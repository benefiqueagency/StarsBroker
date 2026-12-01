import { z } from 'zod';
import { HttpError } from '../security.js';
import { publicUser } from '../serializers.js';
import { serializeTrade } from '../trading.js';
import { sendFile } from '../uploads.js';
import { KYC_KINDS, cancelWithdrawal, serializeMessage, serializeTicket, serializeTransaction } from './cabinet.js';

const idParam = (req) => z.coerce.number().int().positive().parse(req.params.id);
const page = z.object({
	limit: z.coerce.number().int().min(1).max(200).default(50),
	offset: z.coerce.number().int().min(0).default(0),
});

// Everything under /api/admin needs a signed-in user with the admin role.
export default async function adminRoutes(app) {
	const { db } = app;

	app.decorateRequest('admin', null);
	app.addHook('preHandler', async (req) => {
		const user = await app.requireUser(req);
		if (user.role !== 'admin') throw new HttpError(403, 'forbidden');
		req.admin = user;
	});

	const log = (req, action, targetUser, data) =>
		db.query('INSERT INTO admin_log (admin_id, action, target_user, data) VALUES ($1, $2, $3, $4)', [
			req.admin.id,
			action,
			targetUser ?? null,
			data ? JSON.stringify(data) : null,
		]);

	app.get('/stats', async () => {
		const { rows } = await db.query(`SELECT
			(SELECT count(*) FROM users) AS users,
			(SELECT count(*) FROM users WHERE created_at > now() - interval '1 day') AS users_day,
			(SELECT count(*) FROM users WHERE kyc_status = 'pending') AS kyc_pending,
			(SELECT count(*) FROM tickets WHERE status = 'open') AS tickets_open,
			(SELECT count(*) FROM transactions WHERE kind = 'withdrawal' AND status = 'pending') AS withdrawals_pending,
			(SELECT coalesce(sum(balance), 0) FROM accounts WHERE type = 'real') AS real_balance,
			(SELECT count(*) FROM trades WHERE opened_at > now() - interval '1 day') AS trades_day,
			(SELECT count(*) FROM trades WHERE status = 'open') AS trades_open,
			(SELECT coalesce(sum(amount - payout), 0) FROM trades
			  WHERE account_type = 'real' AND status IN ('won','lost') AND closed_at > now() - interval '1 day') AS house_day`);
		const r = rows[0];
		return {
			users: r.users,
			usersDay: r.users_day,
			kycPending: r.kyc_pending,
			ticketsOpen: r.tickets_open,
			withdrawalsPending: r.withdrawals_pending,
			realBalance: r.real_balance,
			tradesDay: r.trades_day,
			tradesOpen: r.trades_open,
			houseDay: r.house_day,
		};
	});

	/* ---------- Users ---------- */

	app.get('/users', async (req) => {
		const q = page
			.extend({
				q: z.string().trim().max(100).optional(),
				kyc: z.enum(['none', 'pending', 'approved', 'rejected']).optional(),
			})
			.parse(req.query);
		const where = [];
		const args = [];
		if (q.q) {
			const n = Number(q.q);
			where.push(
				`(u.email ILIKE $${args.push(`%${q.q}%`)} OR u.username ILIKE $${args.length} OR u.full_name ILIKE $${args.length}${
					Number.isInteger(n) ? ` OR u.id = $${args.push(n)}` : ''
				})`,
			);
		}
		if (q.kyc) where.push(`u.kyc_status = $${args.push(q.kyc)}`);
		const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
		const { rows } = await db.query(
			`SELECT u.*, count(*) OVER() AS total,
			        (SELECT balance FROM accounts WHERE user_id = u.id AND type = 'real') AS real_balance,
			        (SELECT balance FROM accounts WHERE user_id = u.id AND type = 'demo') AS demo_balance
			 FROM users u ${w} ORDER BY u.id DESC LIMIT ${q.limit} OFFSET ${q.offset}`,
			args,
		);
		return {
			total: rows[0]?.total ?? 0,
			users: rows.map((u) => ({
				...publicUser(u),
				blocked: Boolean(u.blocked_at),
				balances: { real: u.real_balance, demo: u.demo_balance },
			})),
		};
	});

	const loadUser = async (id) => {
		const { rows } = await db.query('SELECT * FROM users WHERE id = $1', [id]);
		if (!rows[0]) throw new HttpError(404, 'not_found');
		return rows[0];
	};

	app.get('/users/:id', async (req) => {
		const u = await loadUser(idParam(req));
		const [acc, docs, tx, stats] = await Promise.all([
			db.query('SELECT * FROM accounts WHERE user_id = $1 ORDER BY type', [u.id]),
			db.query('SELECT kind, mime, size, created_at FROM kyc_documents WHERE user_id = $1 ORDER BY kind', [u.id]),
			db.query('SELECT * FROM transactions WHERE user_id = $1 ORDER BY id DESC LIMIT 50', [u.id]),
			db.query(
				`SELECT account_type, count(*) AS trades, count(*) FILTER (WHERE status = 'won') AS won,
				        coalesce(sum(payout - amount) FILTER (WHERE status IN ('won','lost')), 0) AS profit
				 FROM trades WHERE user_id = $1 GROUP BY account_type`,
				[u.id],
			),
		]);
		return {
			user: { ...publicUser(u, acc.rows), blocked: Boolean(u.blocked_at), kycSubmittedAt: u.kyc_submitted_at },
			documents: docs.rows.map((d) => ({ kind: d.kind, mime: d.mime, size: d.size, uploadedAt: d.created_at })),
			transactions: tx.rows.map(serializeTransaction),
			stats: Object.fromEntries(stats.rows.map((s) => [s.account_type, { trades: s.trades, won: s.won, profit: s.profit }])),
		};
	});

	app.patch('/users/:id', async (req) => {
		const id = idParam(req);
		const body = z
			.object({
				status: z.enum(['standard', 'premium', 'vip']).optional(),
				role: z.enum(['user', 'admin']).optional(),
				blocked: z.boolean().optional(),
			})
			.parse(req.body);
		if (Number(id) === Number(req.admin.id) && (body.role === 'user' || body.blocked)) throw new HttpError(400, 'cannot_change_self');
		await loadUser(id);
		const sets = [];
		const args = [id];
		if (body.status) sets.push(`status = $${args.push(body.status)}`);
		if (body.role) sets.push(`role = $${args.push(body.role)}`);
		if (body.blocked !== undefined) sets.push(`blocked_at = ${body.blocked ? 'now()' : 'NULL'}`);
		if (!sets.length) throw new HttpError(400, 'validation_error');
		const { rows } = await db.query(`UPDATE users SET ${sets.join(', ')}, updated_at = now() WHERE id = $1 RETURNING *`, args);
		if (body.blocked) await db.query('DELETE FROM sessions WHERE user_id = $1', [id]);
		await log(req, 'user.update', id, body);
		return { user: { ...publicUser(rows[0]), blocked: Boolean(rows[0].blocked_at) } };
	});

	// Top up, bonus or correction. A negative amount takes money away, never below zero.
	app.post('/users/:id/balance', async (req) => {
		const id = idParam(req);
		const body = z
			.object({
				account: z.enum(['real', 'demo']).default('real'),
				kind: z.enum(['deposit', 'bonus', 'adjustment']),
				amount: z
					.number()
					.min(-1_000_000)
					.max(1_000_000)
					.multipleOf(0.01)
					.refine((n) => n !== 0),
				note: z.string().trim().max(300).optional(),
			})
			.parse(req.body);
		if (body.kind !== 'adjustment' && body.amount < 0) throw new HttpError(400, 'validation_error');
		const client = await db.connect();
		try {
			await client.query('BEGIN');
			const { rows: acc } = await client.query(
				`UPDATE accounts SET balance = balance + $3 WHERE user_id = $1 AND type = $2 AND balance + $3 >= 0 RETURNING balance`,
				[id, body.account, body.amount],
			);
			if (!acc[0]) throw new HttpError(400, 'insufficient_funds');
			const { rows } = await client.query(
				`INSERT INTO transactions (user_id, account_type, kind, amount, status, method, note, created_by, processed_at)
				 VALUES ($1, $2, $3, $4, 'done', 'admin', $5, $6, now()) RETURNING *`,
				[id, body.account, body.kind, body.amount, body.note ?? null, req.admin.id],
			);
			await client.query('COMMIT');
			app.events.emit('balance', { userId: Number(id), account: body.account, balance: acc[0].balance });
			await log(req, 'balance.change', id, body);
			return { transaction: serializeTransaction(rows[0]), balance: acc[0].balance };
		} catch (err) {
			await client.query('ROLLBACK');
			throw err;
		} finally {
			client.release();
		}
	});

	/* ---------- KYC ---------- */

	app.get('/users/:id/documents/:kind', async (req, reply) => {
		const id = idParam(req);
		const kind = z.enum(KYC_KINDS).parse(req.params.kind);
		const { rows } = await db.query('SELECT file FROM kyc_documents WHERE user_id = $1 AND kind = $2', [id, kind]);
		if (!rows[0]) throw new HttpError(404, 'not_found');
		return sendFile(reply, rows[0].file);
	});

	app.post('/users/:id/kyc', async (req) => {
		const id = idParam(req);
		const body = z
			.object({ decision: z.enum(['approve', 'reject']), note: z.string().trim().max(500).optional() })
			.parse(req.body);
		const status = body.decision === 'approve' ? 'approved' : 'rejected';
		const { rows } = await db.query(
			`UPDATE users SET kyc_status = $2, kyc_note = $3, email_verified_at = CASE WHEN $2 = 'approved' THEN coalesce(email_verified_at, now()) ELSE email_verified_at END, updated_at = now()
			 WHERE id = $1 RETURNING *`,
			[id, status, body.note || null],
		);
		if (!rows[0]) throw new HttpError(404, 'not_found');
		await log(req, `kyc.${body.decision}`, id, body.note ? { note: body.note } : null);
		return { user: publicUser(rows[0]) };
	});

	/* ---------- Support ---------- */

	app.get('/tickets', async (req) => {
		const q = page.extend({ status: z.enum(['open', 'answered', 'closed']).optional() }).parse(req.query);
		const args = [];
		const w = q.status ? `WHERE t.status = $${args.push(q.status)}` : '';
		const { rows } = await db.query(
			`SELECT t.*, u.username, u.email,
			        (SELECT body FROM ticket_messages m WHERE m.ticket_id = t.id ORDER BY id DESC LIMIT 1) AS last_body
			 FROM tickets t JOIN users u ON u.id = t.user_id ${w}
			 ORDER BY (t.status = 'open') DESC, t.updated_at DESC LIMIT ${q.limit} OFFSET ${q.offset}`,
			args,
		);
		return { tickets: rows.map((t) => ({ ...serializeTicket(t), user: { id: t.user_id, username: t.username, email: t.email } })) };
	});

	app.get('/tickets/:id', async (req) => {
		const { rows } = await db.query(
			'SELECT t.*, u.username, u.email FROM tickets t JOIN users u ON u.id = t.user_id WHERE t.id = $1',
			[idParam(req)],
		);
		const t = rows[0];
		if (!t) throw new HttpError(404, 'not_found');
		const { rows: msgs } = await db.query('SELECT * FROM ticket_messages WHERE ticket_id = $1 ORDER BY id', [t.id]);
		return {
			ticket: { ...serializeTicket(t), user: { id: t.user_id, username: t.username, email: t.email } },
			messages: msgs.map(serializeMessage),
		};
	});

	app.post('/tickets/:id/messages', async (req) => {
		const id = idParam(req);
		const body = z.object({ message: z.string().trim().min(1).max(5000) }).parse(req.body);
		const { rows: t } = await db.query(
			`UPDATE tickets SET status = 'answered', updated_at = now() WHERE id = $1 RETURNING *`,
			[id],
		);
		if (!t[0]) throw new HttpError(404, 'not_found');
		const { rows } = await db.query(
			'INSERT INTO ticket_messages (ticket_id, author_id, staff, body) VALUES ($1, $2, true, $3) RETURNING *',
			[id, req.admin.id, body.message],
		);
		return { message: serializeMessage(rows[0]) };
	});

	app.post('/tickets/:id/close', async (req) => {
		const { rowCount } = await db.query(`UPDATE tickets SET status = 'closed', updated_at = now() WHERE id = $1`, [
			idParam(req),
		]);
		if (!rowCount) throw new HttpError(404, 'not_found');
		return { ok: true };
	});

	/* ---------- Withdrawals ---------- */

	app.get('/withdrawals', async (req) => {
		const q = page.extend({ status: z.enum(['pending', 'done', 'rejected', 'cancelled']).optional() }).parse(req.query);
		const args = [];
		const w = q.status ? `AND t.status = $${args.push(q.status)}` : '';
		const { rows } = await db.query(
			`SELECT t.*, u.username, u.email FROM transactions t JOIN users u ON u.id = t.user_id
			 WHERE t.kind = 'withdrawal' ${w} ORDER BY t.id DESC LIMIT ${q.limit} OFFSET ${q.offset}`,
			args,
		);
		return {
			withdrawals: rows.map((t) => ({ ...serializeTransaction(t), user: { id: t.user_id, username: t.username, email: t.email } })),
		};
	});

	app.post('/withdrawals/:id', async (req) => {
		const id = idParam(req);
		const body = z
			.object({ decision: z.enum(['paid', 'reject']), note: z.string().trim().max(300).optional() })
			.parse(req.body);
		if (body.decision === 'reject') {
			const res = await cancelWithdrawal(db, id, { status: 'rejected', note: body.note });
			app.events.emit('balance', { userId: res.userId, account: 'real', balance: res.balance });
			await log(req, 'withdrawal.reject', res.userId, { id, note: body.note });
			return { transaction: res.transaction };
		}
		const { rows } = await db.query(
			`UPDATE transactions SET status = 'done', note = COALESCE($2, note), processed_at = now()
			 WHERE id = $1 AND kind = 'withdrawal' AND status = 'pending' RETURNING *`,
			[id, body.note || null],
		);
		if (!rows[0]) throw new HttpError(409, 'not_pending');
		await log(req, 'withdrawal.paid', rows[0].user_id, { id });
		return { transaction: serializeTransaction(rows[0]) };
	});

	/* ---------- Trades ---------- */

	app.get('/trades', async (req) => {
		const q = page
			.extend({
				userId: z.coerce.number().int().optional(),
				account: z.enum(['demo', 'real']).optional(),
				status: z.enum(['open', 'closed']).optional(),
			})
			.parse(req.query);
		const where = [];
		const args = [];
		if (q.userId) where.push(`t.user_id = $${args.push(q.userId)}`);
		if (q.account) where.push(`t.account_type = $${args.push(q.account)}`);
		if (q.status === 'open') where.push(`t.status = 'open'`);
		if (q.status === 'closed') where.push(`t.status <> 'open'`);
		const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
		const { rows } = await db.query(
			`SELECT t.*, a.symbol, u.username FROM trades t JOIN assets a ON a.id = t.asset_id JOIN users u ON u.id = t.user_id
			 ${w} ORDER BY t.id DESC LIMIT ${q.limit} OFFSET ${q.offset}`,
			args,
		);
		return { trades: rows.map((r) => ({ ...serializeTrade(r), userId: r.user_id, username: r.username })) };
	});

	/* ---------- Assets ---------- */

	app.get('/assets', async () => {
		const { rows } = await db.query('SELECT * FROM assets ORDER BY sort, id');
		return {
			assets: rows.map((a) => ({
				symbol: a.symbol,
				name: a.name,
				kind: a.kind,
				source: a.source,
				payoutPercent: Number(a.payout_percent),
				enabled: a.enabled,
				available: app.market.quote(a.symbol) !== null && a.enabled,
			})),
		};
	});

	app.patch('/assets/:symbol', async (req) => {
		const symbol = z.string().max(20).parse(req.params.symbol);
		const body = z
			.object({ payoutPercent: z.number().int().min(1).max(100).optional(), enabled: z.boolean().optional() })
			.parse(req.body);
		const { rows } = await db.query(
			`UPDATE assets SET payout_percent = COALESCE($2, payout_percent), enabled = COALESCE($3, enabled)
			 WHERE symbol = $1 RETURNING symbol`,
			[symbol, body.payoutPercent ?? null, body.enabled ?? null],
		);
		if (!rows[0]) throw new HttpError(404, 'not_found');
		await app.market.reloadAssets();
		await log(req, 'asset.update', null, { symbol, ...body });
		return { ok: true };
	});

	app.get('/log', async (req) => {
		const q = page.parse(req.query);
		const { rows } = await db.query(
			`SELECT l.*, a.username AS admin_name, u.username AS target_name FROM admin_log l
			 LEFT JOIN users a ON a.id = l.admin_id LEFT JOIN users u ON u.id = l.target_user
			 ORDER BY l.id DESC LIMIT ${q.limit} OFFSET ${q.offset}`,
		);
		return {
			log: rows.map((l) => ({
				id: l.id,
				action: l.action,
				admin: l.admin_name,
				target: l.target_user ? { id: l.target_user, username: l.target_name } : null,
				data: l.data,
				createdAt: l.created_at,
			})),
		};
	});
}

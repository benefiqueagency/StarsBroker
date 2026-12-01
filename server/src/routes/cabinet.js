import { z } from 'zod';
import config from '../config.js';
import { HttpError } from '../security.js';
import { serializeMe } from '../serializers.js';
import { readUpload, removeFile, saveFile, sendFile } from '../uploads.js';

export const KYC_KINDS = ['id_front', 'id_back', 'selfie', 'address'];
const REQUIRED_KYC = ['id_front', 'selfie'];

export const serializeTicket = (t) => ({
	id: t.id,
	subject: t.subject,
	status: t.status,
	createdAt: t.created_at,
	updatedAt: t.updated_at,
	lastMessage: t.last_body ?? undefined,
});
export const serializeMessage = (m) => ({ id: m.id, body: m.body, staff: m.staff, createdAt: m.created_at });
export const serializeTransaction = (t) => ({
	id: t.id,
	account: t.account_type,
	kind: t.kind,
	amount: t.amount,
	status: t.status,
	method: t.method,
	details: t.details,
	note: t.note,
	createdAt: t.created_at,
	processedAt: t.processed_at,
});

// Profile documents, support tickets, money history and leaderboard.
export default async function cabinetRoutes(app) {
	const { db } = app;

	/* ---------- Files ---------- */

	app.get('/files/avatar/:id', async (req, reply) => {
		const id = z.coerce.number().int().parse(req.params.id);
		const { rows } = await db.query('SELECT avatar_file FROM users WHERE id = $1', [id]);
		if (!rows[0]?.avatar_file) throw new HttpError(404, 'not_found');
		return sendFile(reply, rows[0].avatar_file);
	});

	/* ---------- KYC ---------- */

	app.get('/kyc', async (req) => {
		const user = await app.requireUser(req);
		const { rows } = await db.query('SELECT kind, mime, size, created_at FROM kyc_documents WHERE user_id = $1', [user.id]);
		return {
			status: user.kyc_status,
			note: user.kyc_note,
			required: REQUIRED_KYC,
			documents: rows.map((d) => ({ kind: d.kind, mime: d.mime, size: d.size, uploadedAt: d.created_at })),
		};
	});

	app.post('/kyc/documents/:kind', { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } }, async (req) => {
		const user = await app.requireUser(req);
		const kind = z.enum(KYC_KINDS).parse(req.params.kind);
		if (['pending', 'approved'].includes(user.kyc_status)) throw new HttpError(409, 'kyc_locked');
		const { buf, mime } = await readUpload(req, { maxBytes: 10 * 1024 * 1024, allowPdf: true });
		const file = await saveFile(`kyc/${user.id}`, buf, mime);
		const { rows: old } = await db.query('SELECT file FROM kyc_documents WHERE user_id = $1 AND kind = $2', [user.id, kind]);
		await db.query(
			`INSERT INTO kyc_documents (user_id, kind, file, mime, size) VALUES ($1, $2, $3, $4, $5)
			 ON CONFLICT (user_id, kind) DO UPDATE SET file = EXCLUDED.file, mime = EXCLUDED.mime, size = EXCLUDED.size, created_at = now()`,
			[user.id, kind, file, mime, buf.length],
		);
		if (old[0]) await removeFile(old[0].file);
		return { ok: true };
	});

	app.post('/kyc/submit', async (req) => {
		const user = await app.requireUser(req);
		if (['pending', 'approved'].includes(user.kyc_status)) throw new HttpError(409, 'kyc_locked');
		if (!user.full_name || !user.birth_date || !user.country) throw new HttpError(400, 'profile_incomplete');
		const { rows } = await db.query('SELECT kind FROM kyc_documents WHERE user_id = $1', [user.id]);
		const have = new Set(rows.map((r) => r.kind));
		if (!REQUIRED_KYC.every((k) => have.has(k))) throw new HttpError(400, 'documents_missing');
		const { rows: u } = await db.query(
			`UPDATE users SET kyc_status = 'pending', kyc_note = NULL, kyc_submitted_at = now() WHERE id = $1 RETURNING *`,
			[user.id],
		);
		return serializeMe(db, u[0]);
	});

	/* ---------- Support ---------- */

	app.get('/tickets', async (req) => {
		const user = await app.requireUser(req);
		const { rows } = await db.query(
			`SELECT t.*, (SELECT body FROM ticket_messages m WHERE m.ticket_id = t.id ORDER BY id DESC LIMIT 1) AS last_body
			 FROM tickets t WHERE user_id = $1 ORDER BY updated_at DESC LIMIT 100`,
			[user.id],
		);
		return { tickets: rows.map(serializeTicket) };
	});

	app.post('/tickets', { config: { rateLimit: { max: 10, timeWindow: '10 minutes' } } }, async (req, reply) => {
		const user = await app.requireUser(req);
		const body = z
			.object({ subject: z.string().trim().min(3).max(120), message: z.string().trim().min(5).max(5000) })
			.parse(req.body);
		const { rows } = await db.query('INSERT INTO tickets (user_id, subject) VALUES ($1, $2) RETURNING *', [
			user.id,
			body.subject,
		]);
		await db.query('INSERT INTO ticket_messages (ticket_id, author_id, body) VALUES ($1, $2, $3)', [
			rows[0].id,
			user.id,
			body.message,
		]);
		return reply.code(201).send({ ticket: serializeTicket(rows[0]) });
	});

	const ownTicket = async (user, id) => {
		const { rows } = await db.query('SELECT * FROM tickets WHERE id = $1 AND user_id = $2', [id, user.id]);
		if (!rows[0]) throw new HttpError(404, 'not_found');
		return rows[0];
	};

	app.get('/tickets/:id', async (req) => {
		const user = await app.requireUser(req);
		const t = await ownTicket(user, z.coerce.number().int().parse(req.params.id));
		const { rows } = await db.query('SELECT * FROM ticket_messages WHERE ticket_id = $1 ORDER BY id', [t.id]);
		return { ticket: serializeTicket(t), messages: rows.map(serializeMessage) };
	});

	app.post('/tickets/:id/messages', { config: { rateLimit: { max: 30, timeWindow: '10 minutes' } } }, async (req) => {
		const user = await app.requireUser(req);
		const t = await ownTicket(user, z.coerce.number().int().parse(req.params.id));
		if (t.status === 'closed') throw new HttpError(409, 'ticket_closed');
		const body = z.object({ message: z.string().trim().min(1).max(5000) }).parse(req.body);
		const { rows } = await db.query(
			'INSERT INTO ticket_messages (ticket_id, author_id, body) VALUES ($1, $2, $3) RETURNING *',
			[t.id, user.id, body.message],
		);
		await db.query(`UPDATE tickets SET status = 'open', updated_at = now() WHERE id = $1`, [t.id]);
		return { message: serializeMessage(rows[0]) };
	});

	app.post('/tickets/:id/close', async (req) => {
		const user = await app.requireUser(req);
		const t = await ownTicket(user, z.coerce.number().int().parse(req.params.id));
		await db.query(`UPDATE tickets SET status = 'closed', updated_at = now() WHERE id = $1`, [t.id]);
		return { ok: true };
	});

	/* ---------- Money ---------- */

	app.get('/transactions', async (req) => {
		const user = await app.requireUser(req);
		const q = z
			.object({ kind: z.enum(['deposit', 'withdrawal', 'bonus', 'adjustment']).optional() })
			.parse(req.query);
		const args = [user.id];
		const kind = q.kind ? `AND kind = $${args.push(q.kind)}` : '';
		const { rows } = await db.query(
			`SELECT * FROM transactions WHERE user_id = $1 ${kind} ORDER BY id DESC LIMIT 200`,
			args,
		);
		return { transactions: rows.map(serializeTransaction) };
	});

	// A withdrawal request holds the money at once; an admin pays it out by hand or rejects it.
	app.post('/withdrawals', { config: { rateLimit: { max: 10, timeWindow: '10 minutes' } } }, async (req, reply) => {
		const user = await app.requireUser(req);
		const body = z
			.object({
				amount: z.number().min(config.minWithdrawal).max(1_000_000).multipleOf(0.01),
				method: z.enum(['card', 'crypto', 'bank']),
				details: z.string().trim().min(4).max(200),
			})
			.parse(req.body);
		if (user.kyc_status !== 'approved') throw new HttpError(403, 'kyc_required');
		const client = await db.connect();
		try {
			await client.query('BEGIN');
			const { rows: acc } = await client.query(
				`UPDATE accounts SET balance = balance - $2 WHERE user_id = $1 AND type = 'real' AND balance >= $2 RETURNING balance`,
				[user.id, body.amount],
			);
			if (!acc[0]) throw new HttpError(400, 'insufficient_funds');
			const { rows } = await client.query(
				`INSERT INTO transactions (user_id, account_type, kind, amount, status, method, details, created_by)
				 VALUES ($1, 'real', 'withdrawal', $2, 'pending', $3, $4, $1) RETURNING *`,
				[user.id, -body.amount, body.method, body.details],
			);
			await client.query('COMMIT');
			app.events.emit('balance', { userId: Number(user.id), account: 'real', balance: acc[0].balance });
			return reply.code(201).send({ transaction: serializeTransaction(rows[0]), balance: acc[0].balance });
		} catch (err) {
			await client.query('ROLLBACK');
			throw err;
		} finally {
			client.release();
		}
	});

	app.post('/withdrawals/:id/cancel', async (req) => {
		const user = await app.requireUser(req);
		const id = z.coerce.number().int().parse(req.params.id);
		const res = await cancelWithdrawal(db, id, { userId: user.id, status: 'cancelled' });
		app.events.emit('balance', { userId: Number(user.id), account: 'real', balance: res.balance });
		return res;
	});

	/* ---------- Leaders ---------- */

	app.get('/leaders', async (req) => {
		const period = z.enum(['day', 'week', 'month']).default('day').parse(req.query.period);
		const interval = { day: '1 day', week: '7 days', month: '30 days' }[period];
		const { rows } = await db.query(
			`SELECT u.id, u.username, u.country, u.status, u.avatar_file,
			        sum(t.payout - t.amount) AS profit, count(*) AS trades,
			        count(*) FILTER (WHERE t.status = 'won') AS won
			 FROM trades t JOIN users u ON u.id = t.user_id
			 WHERE t.account_type = 'real' AND t.status IN ('won', 'lost') AND t.closed_at > now() - $1::interval
			   AND u.blocked_at IS NULL AND u.role = 'user'
			 GROUP BY u.id HAVING sum(t.payout - t.amount) > 0
			 ORDER BY profit DESC LIMIT 50`,
			[interval],
		);
		return {
			period,
			leaders: rows.map((r, i) => ({
				place: i + 1,
				id: r.id,
				// Only part of the name is shown to protect privacy.
				name: r.username.length > 3 ? `${r.username.slice(0, 3)}***` : `${r.username[0]}***`,
				country: r.country,
				status: r.status,
				avatarUrl: r.avatar_file ? `/api/files/avatar/${r.id}` : null,
				profit: Math.round(r.profit * 100) / 100,
				trades: r.trades,
				winRate: r.trades ? Math.round((r.won / r.trades) * 100) : 0,
			})),
		};
	});
}

// Returns the held money to the real account. Used by the user (cancel) and by an admin (reject).
export async function cancelWithdrawal(db, id, { userId, status, note }) {
	const client = await db.connect();
	try {
		await client.query('BEGIN');
		const args = [id];
		const own = userId ? `AND user_id = $${args.push(userId)}` : '';
		const { rows } = await client.query(
			`SELECT * FROM transactions WHERE id = $1 ${own} AND kind = 'withdrawal' FOR UPDATE`,
			args,
		);
		const t = rows[0];
		if (!t) throw new HttpError(404, 'not_found');
		if (t.status !== 'pending') throw new HttpError(409, 'not_pending');
		const { rows: acc } = await client.query(
			`UPDATE accounts SET balance = balance + $2 WHERE user_id = $1 AND type = 'real' RETURNING balance`,
			[t.user_id, -t.amount],
		);
		const { rows: upd } = await client.query(
			`UPDATE transactions SET status = $2, note = COALESCE($3, note), processed_at = now() WHERE id = $1 RETURNING *`,
			[id, status, note ?? null],
		);
		await client.query('COMMIT');
		return { transaction: serializeTransaction(upd[0]), balance: acc[0].balance, userId: Number(t.user_id) };
	} catch (err) {
		await client.query('ROLLBACK');
		throw err;
	} finally {
		client.release();
	}
}

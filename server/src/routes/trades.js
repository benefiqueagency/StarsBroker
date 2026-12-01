import { z } from 'zod';
import config from '../config.js';
import { DURATIONS, MAX_AMOUNT, MIN_AMOUNT, openTrade, serializeTrade } from '../trading.js';

const openBody = z.object({
	symbol: z.string().min(2).max(20),
	direction: z.enum(['up', 'down']),
	amount: z.number().min(MIN_AMOUNT).max(MAX_AMOUNT).multipleOf(0.01),
	duration: z.number().int().refine((d) => DURATIONS.includes(d)),
	account: z.enum(['demo', 'real']).default('demo'),
});

export default async function tradeRoutes(app) {
	const { db } = app;

	app.post('/trades', { config: { rateLimit: { max: 120, timeWindow: '1 minute' } } }, async (req, reply) => {
		const user = await app.requireUser(req);
		const body = openBody.parse(req.body);
		const result = await openTrade(db, app.market, user, body);
		app.events.emit('trade', { userId: Number(user.id), trade: result.trade, balance: result.balance });
		return reply.code(201).send(result);
	});

	app.get('/trades', async (req) => {
		const user = await app.requireUser(req);
		const q = z
			.object({
				status: z.enum(['open', 'closed', 'all']).default('all'),
				account: z.enum(['demo', 'real']).optional(),
				limit: z.coerce.number().int().min(1).max(200).default(50),
				before: z.coerce.number().int().optional(),
			})
			.parse(req.query);
		const where = ['t.user_id = $1'];
		const args = [user.id];
		if (q.status === 'open') where.push(`t.status = 'open'`);
		if (q.status === 'closed') where.push(`t.status <> 'open'`);
		if (q.account) where.push(`t.account_type = $${args.push(q.account)}`);
		if (q.before) where.push(`t.id < $${args.push(q.before)}`);
		const { rows } = await db.query(
			`SELECT t.*, a.symbol FROM trades t JOIN assets a ON a.id = t.asset_id
			 WHERE ${where.join(' AND ')} ORDER BY t.id DESC LIMIT ${q.limit}`,
			args,
		);
		return { trades: rows.map((r) => serializeTrade(r)) };
	});

	app.get('/trades/stats', async (req) => {
		const user = await app.requireUser(req);
		const account = z.enum(['demo', 'real']).default('demo').parse(req.query.account);
		const { rows } = await db.query(
			`SELECT count(*) FILTER (WHERE status IN ('won','lost')) AS finished,
			        count(*) FILTER (WHERE status = 'won') AS won,
			        coalesce(sum(payout - amount) FILTER (WHERE status IN ('won','lost')), 0) AS profit
			 FROM trades WHERE user_id = $1 AND account_type = $2`,
			[user.id, account],
		);
		const r = rows[0];
		return {
			finished: r.finished,
			won: r.won,
			winRate: r.finished ? r.won / r.finished : null,
			profit: Number(r.profit),
		};
	});

	// The demo balance can be topped back up to the starting amount at any time.
	app.post('/accounts/demo/refill', async (req) => {
		const user = await app.requireUser(req);
		const { rows } = await db.query(
			`UPDATE accounts SET balance = GREATEST(balance, $2) WHERE user_id = $1 AND type = 'demo' RETURNING balance`,
			[user.id, config.demoBalance],
		);
		const balance = Number(rows[0].balance);
		app.events.emit('balance', { userId: Number(user.id), account: 'demo', balance });
		return { balance };
	});
}

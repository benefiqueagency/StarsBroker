import { withTransaction } from './db.js';
import { HttpError } from './security.js';

export const DURATIONS = [30, 60, 120, 180, 300, 600, 900, 1800, 3600];
export const MIN_AMOUNT = 1;
export const MAX_AMOUNT = 10000;

export function serializeTrade(t, symbol) {
	return {
		id: t.id,
		asset: symbol ?? t.symbol,
		account: t.account_type,
		direction: t.direction,
		amount: Number(t.amount),
		payoutPercent: Number(t.payout_percent),
		openPrice: Number(t.open_price),
		closePrice: t.close_price === null ? null : Number(t.close_price),
		openedAt: t.opened_at,
		expiresAt: t.expires_at,
		closedAt: t.closed_at,
		status: t.status,
		payout: t.payout === null ? null : Number(t.payout),
		profit: t.payout === null ? null : Number(t.payout) - Number(t.amount),
	};
}

// Opens a trade: takes the amount from the balance and locks in the current price.
export async function openTrade(db, hub, user, { symbol, direction, amount, duration, account }) {
	const feed = hub.feed(symbol);
	if (!feed || !feed.row.enabled) throw new HttpError(400, 'unknown_asset');
	const quote = hub.quote(symbol);
	if (!quote) throw new HttpError(409, 'market_unavailable');
	if (!DURATIONS.includes(duration)) throw new HttpError(400, 'bad_duration');

	return withTransaction(db, async (client) => {
		const { rows: accs } = await client.query(
			`UPDATE accounts SET balance = balance - $3
			 WHERE user_id = $1 AND type = $2 AND balance >= $3
			 RETURNING id, type, balance`,
			[user.id, account, amount],
		);
		if (!accs[0]) throw new HttpError(409, 'insufficient_funds');
		const { rows } = await client.query(
			`INSERT INTO trades (user_id, account_id, account_type, asset_id, direction, amount, payout_percent, open_price, expires_at)
			 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, now() + $9 * interval '1 second')
			 RETURNING *`,
			[user.id, accs[0].id, account, feed.row.id, direction, amount, feed.row.payout_percent, quote.price, duration],
		);
		return { trade: serializeTrade(rows[0], symbol), balance: Number(accs[0].balance) };
	});
}

export function outcome(direction, open, close) {
	if (close === open) return 'draw';
	return (direction === 'up') === close > open ? 'won' : 'lost';
}

// Closes every trade whose time is up at the current price. Returns the closed trades.
export async function settleDue(db, hub, now = new Date()) {
	const symbols = new Map(hub.assets().map((a) => [a.id, a.symbol]));
	return withTransaction(db, async (client) => {
		const { rows } = await client.query(
			`SELECT * FROM trades WHERE status = 'open' AND expires_at <= $1
			 ORDER BY expires_at LIMIT 500 FOR UPDATE SKIP LOCKED`,
			[now],
		);
		const closed = [];
		for (const t of rows) {
			const symbol = symbols.get(t.asset_id);
			const feed = hub.feed(symbol);
			// No price for too long (feed outage): give the money back.
			const price = feed && feed.price !== null && Date.now() - feed.updatedAt < 60000 ? feed.price : null;
			const status = price === null ? 'cancelled' : outcome(t.direction, Number(t.open_price), price);
			const amount = Number(t.amount);
			const payout =
				status === 'won' ? round2(amount * (1 + Number(t.payout_percent) / 100)) : status === 'lost' ? 0 : amount;
			const { rows: upd } = await client.query(
				`UPDATE trades SET status = $2, close_price = $3, payout = $4, closed_at = now() WHERE id = $1 RETURNING *`,
				[t.id, status, price ?? t.open_price, payout],
			);
			let balance = null;
			if (payout > 0) {
				const { rows: acc } = await client.query(
					'UPDATE accounts SET balance = balance + $2 WHERE id = $1 RETURNING balance',
					[t.account_id, payout],
				);
				balance = Number(acc[0].balance);
			}
			closed.push({ userId: Number(t.user_id), trade: serializeTrade(upd[0], symbol), balance });
		}
		return closed;
	});
}

const round2 = (n) => Math.round(n * 100) / 100;

export function startSettlement(app, intervalMs = 250) {
	let busy = false;
	const timer = setInterval(async () => {
		if (busy) return;
		busy = true;
		try {
			const closed = await settleDue(app.db, app.market);
			for (const c of closed) app.events.emit('trade', c);
		} catch (err) {
			app.log.error(err, 'settlement failed');
		} finally {
			busy = false;
		}
	}, intervalMs);
	return () => clearInterval(timer);
}

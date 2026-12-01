import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import { settleDue } from '../src/trading.js';
import { cookieFrom, setup } from './helpers.js';

let app, db, cookie;
before(async () => {
	({ app, db } = await setup());
	const res = await app.inject({
		method: 'POST',
		url: '/api/auth/register',
		payload: { username: 'bull', email: 'bull@example.com', password: 'password123', acceptTerms: true },
	});
	cookie = cookieFrom(res);
});
after(() => app.close());

const balances = async () => {
	const me = (await app.inject({ url: '/api/me', headers: { cookie } })).json().user;
	return Object.fromEntries(me.accounts.map((a) => [a.type, a.balance]));
};
const open = (payload) => app.inject({ method: 'POST', url: '/api/trades', headers: { cookie }, payload });
// Pretend the trade's time is up.
const expireAll = () => db.query(`UPDATE trades SET expires_at = now() - interval '1 second' WHERE status = 'open'`);

test('assets list and candles are served', async () => {
	const { assets, durations } = (await app.inject({ url: '/api/market/assets' })).json();
	const qb = assets.find((a) => a.symbol === 'QBCOIN');
	assert.equal(qb.available, true);
	assert.equal(qb.payoutPercent, 85);
	assert.ok(durations.includes(60));
	const { candles } = (await app.inject({ url: '/api/market/candles/EURUSD?tf=1m&limit=50' })).json();
	assert.equal(candles.length, 50);
	assert.ok(candles.every((c) => c.h >= c.l && c.h >= c.o && c.l <= c.c));
	assert.equal((await app.inject({ url: '/api/market/candles/NOPE' })).statusCode, 404);
});

test('a winning UP trade pays amount + payout', async () => {
	app.market.setPrice('EURUSD', 1.1);
	const res = await open({ symbol: 'EURUSD', direction: 'up', amount: 100, duration: 60 });
	assert.equal(res.statusCode, 201);
	assert.equal(res.json().trade.openPrice, 1.1);
	assert.equal((await balances()).demo, 9900);

	app.market.setPrice('EURUSD', 1.2);
	await expireAll();
	const closed = await settleDue(db, app.market);
	assert.equal(closed.length, 1);
	assert.equal(closed[0].trade.status, 'won');
	assert.equal(closed[0].trade.payout, 182);
	assert.equal((await balances()).demo, 10082);
});

test('a losing DOWN trade loses the amount; a flat price returns it', async () => {
	app.market.setPrice('EURUSD', 1.1);
	await open({ symbol: 'EURUSD', direction: 'down', amount: 50, duration: 30 });
	await open({ symbol: 'GBPUSD', direction: 'down', amount: 20, duration: 30 });
	const gbp = app.market.quote('GBPUSD').price;
	app.market.setPrice('EURUSD', 1.15);
	app.market.setPrice('GBPUSD', gbp);
	await expireAll();
	const closed = await settleDue(db, app.market);
	const byAsset = Object.fromEntries(closed.map((c) => [c.trade.asset, c.trade]));
	assert.equal(byAsset.EURUSD.status, 'lost');
	assert.equal(byAsset.GBPUSD.status, 'draw');
	assert.equal((await balances()).demo, 10082 - 50);
});

test('cannot trade more than the balance, on a closed market, or with a bad duration', async () => {
	let res = await open({ symbol: 'EURUSD', direction: 'up', amount: 5, duration: 60, account: 'real' });
	assert.equal(res.json().error, 'insufficient_funds');
	res = await open({ symbol: 'BTCUSDT', direction: 'up', amount: 5, duration: 60 });
	assert.equal(res.json().error, 'market_unavailable');
	res = await open({ symbol: 'EURUSD', direction: 'up', amount: 5, duration: 7 });
	assert.equal(res.statusCode, 400);
	res = await app.inject({ method: 'POST', url: '/api/trades', payload: { symbol: 'EURUSD', direction: 'up', amount: 5, duration: 60 } });
	assert.equal(res.statusCode, 401);
});

test('history, stats and demo refill', async () => {
	const { trades } = (await app.inject({ url: '/api/trades?status=closed', headers: { cookie } })).json();
	assert.equal(trades.length, 3);
	const stats = (await app.inject({ url: '/api/trades/stats', headers: { cookie } })).json();
	assert.equal(stats.finished, 2);
	assert.equal(stats.won, 1);
	assert.equal(stats.profit, 82 - 50);

	await open({ symbol: 'EURUSD', direction: 'up', amount: 9000, duration: 60 });
	const res = await app.inject({ method: 'POST', url: '/api/accounts/demo/refill', headers: { cookie } });
	assert.equal(res.json().balance, 10000);
});

test('websocket streams ticks and the user’s trades', async () => {
	await app.listen({ port: 0, host: '127.0.0.1' });
	const { port } = app.server.address();
	const ws = new WebSocket(`ws://127.0.0.1:${port}/api/ws`, { headers: { cookie } });
	const messages = [];
	ws.on('message', (m) => messages.push(JSON.parse(m)));
	await new Promise((r) => ws.on('open', r));
	ws.send(JSON.stringify({ type: 'subscribe', symbols: ['EURUSD'] }));
	const waitFor = async (pred) => {
		for (let i = 0; i < 50; i++) {
			const m = messages.find(pred);
			if (m) return m;
			await new Promise((r) => setTimeout(r, 20));
		}
		throw new Error('message not received');
	};
	await waitFor((m) => m.type === 'hello' && m.signedIn);
	app.market.setPrice('EURUSD', 1.3);
	app.market.setPrice('GBPUSD', 1.3);
	const tick = await waitFor((m) => m.type === 'tick');
	assert.equal(tick.s, 'EURUSD');
	assert.ok(!messages.some((m) => m.type === 'tick' && m.s === 'GBPUSD'));
	await open({ symbol: 'EURUSD', direction: 'up', amount: 10, duration: 60 });
	const tr = await waitFor((m) => m.type === 'trade');
	assert.equal(tr.trade.status, 'open');
	ws.close();
});

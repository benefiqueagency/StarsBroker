import { loadSessionUser } from '../sessions.js';

// One socket per browser tab. Everyone gets prices; signed-in users also get their trades and balances.
//   client -> {type:'subscribe', symbols:[...]}
//   server -> {type:'tick', s, p, t} | {type:'trade', trade, balance} | {type:'balance', account, balance}
export default async function wsRoutes(app) {
	const byUser = new Map();

	const sendTo = (userId, msg) => {
		const set = byUser.get(userId);
		if (!set) return;
		const data = JSON.stringify(msg);
		for (const s of set) if (s.readyState === 1) s.send(data);
	};

	app.events.on('trade', ({ userId, trade, balance }) => sendTo(userId, { type: 'trade', trade, balance }));
	app.events.on('balance', ({ userId, account, balance }) => sendTo(userId, { type: 'balance', account, balance }));

	app.get('/ws', { websocket: true }, async (socket, req) => {
		const subs = new Set();
		const onTick = (tick) => {
			if (subs.has(tick.s) && socket.readyState === 1) socket.send(JSON.stringify({ type: 'tick', ...tick }));
		};
		// Attach handlers before any await so early messages are not lost.
		socket.on('message', (raw) => {
			try {
				const msg = JSON.parse(raw);
				if (msg.type === 'subscribe' && Array.isArray(msg.symbols)) {
					subs.clear();
					msg.symbols.slice(0, 20).forEach((s) => subs.add(String(s)));
				}
			} catch {
				// ignore malformed messages
			}
		});
		app.market.on('tick', onTick);
		let userId = null;
		socket.on('close', () => {
			app.market.off('tick', onTick);
			if (userId !== null) byUser.get(userId)?.delete(socket);
		});

		const user = await loadSessionUser(app.db, req).catch(() => null);
		if (user) {
			userId = Number(user.id);
			if (!byUser.has(userId)) byUser.set(userId, new Set());
			byUser.get(userId).add(socket);
		}
		if (socket.readyState === 1) socket.send(JSON.stringify({ type: 'hello', signedIn: Boolean(user) }));
	});
}

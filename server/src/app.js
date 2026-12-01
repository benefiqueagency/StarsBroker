import { EventEmitter } from 'node:events';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import rateLimit from '@fastify/rate-limit';
import multipart from '@fastify/multipart';
import websocket from '@fastify/websocket';
import { ZodError } from 'zod';
import config from './config.js';
import { createPool } from './db.js';
import { createMailer } from './mailer.js';
import { MarketHub } from './market/hub.js';
import { HttpError } from './security.js';
import { loadSessionUser } from './sessions.js';
import { startSettlement } from './trading.js';
import authRoutes from './routes/auth.js';
import meRoutes from './routes/me.js';
import marketRoutes from './routes/market.js';
import tradeRoutes from './routes/trades.js';
import wsRoutes from './routes/ws.js';
import cabinetRoutes from './routes/cabinet.js';
import adminRoutes from './routes/admin.js';

export async function buildApp({
	db = createPool(),
	mailer,
	logger = !config.isProd ? { level: 'info' } : true,
	// live: connect to exchanges and run simulators; settlement: close expired trades in the background.
	live = true,
	settlement = true,
} = {}) {
	const app = Fastify({ logger, trustProxy: true, bodyLimit: 1024 * 1024 });
	app.decorate('db', db);
	app.decorate('mailer', mailer || createMailer(app.log));
	app.decorate('events', new EventEmitter().setMaxListeners(0));
	const market = new MarketHub(db, { live, log: app.log });
	app.decorate('market', market);

	app.decorate('requireUser', async (req) => {
		const user = await loadSessionUser(db, req);
		if (!user) throw new HttpError(401, 'unauthorized');
		return user;
	});

	await app.register(cookie);
	await app.register(rateLimit, { max: 600, timeWindow: '1 minute' });
	await app.register(websocket);
	await app.register(multipart, { limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 5 } });

	app.setErrorHandler((err, req, reply) => {
		if (err instanceof ZodError) {
			return reply.code(400).send({
				error: 'validation_error',
				fields: err.issues.map((i) => ({ path: i.path.join('.'), code: i.code })),
			});
		}
		if (err instanceof HttpError) return reply.code(err.statusCode).send({ error: err.code });
		if (err.statusCode === 429) return reply.code(429).send({ error: 'too_many_requests' });
		if (err.statusCode && err.statusCode < 500) return reply.code(err.statusCode).send({ error: err.code || 'bad_request' });
		req.log.error(err);
		return reply.code(500).send({ error: 'server_error' });
	});

	app.get('/api/health', async () => {
		await db.query('SELECT 1');
		return { ok: true };
	});
	await app.register(authRoutes, { prefix: '/api/auth' });
	await app.register(meRoutes, { prefix: '/api/me' });
	await app.register(marketRoutes, { prefix: '/api/market' });
	await app.register(tradeRoutes, { prefix: '/api' });
	await app.register(wsRoutes, { prefix: '/api' });
	await app.register(cabinetRoutes, { prefix: '/api' });
	await app.register(adminRoutes, { prefix: '/api/admin' });

	let stopSettlement = () => {};
	// Called after migrations: loads assets, starts price feeds and trade settlement.
	app.decorate('startMarket', async () => {
		await market.start();
		if (settlement) stopSettlement = startSettlement(app);
	});

	app.addHook('onClose', async () => {
		stopSettlement();
		market.stop();
		await db.end();
	});
	return app;
}

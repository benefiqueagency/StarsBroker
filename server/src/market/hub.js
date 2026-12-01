import { EventEmitter } from 'node:events';
import WebSocket from 'ws';
import { CandleSeries, TIMEFRAMES } from './candles.js';
import { SimWalk, parseSim } from './sim.js';

const SEC5_CAPACITY = 6 * 3600 / 5; // 6 hours of 5-second candles
const MIN1_CAPACITY = 3 * 24 * 60; // 3 days of 1-minute candles
const SIM_TICK_MS = 500;
const STALE_MS = 15000;
const BINANCE_WS = process.env.BINANCE_WS || 'wss://data-stream.binance.vision/stream';
const BINANCE_REST = process.env.BINANCE_REST || 'https://data-api.binance.vision/api/v3';

class AssetFeed {
	constructor(row) {
		this.row = row;
		this.symbol = row.symbol;
		this.s5 = new CandleSeries(5, SEC5_CAPACITY);
		this.m1 = new CandleSeries(60, MIN1_CAPACITY);
		this.price = null;
		this.updatedAt = 0;
	}

	tick(price, ms = Date.now()) {
		this.price = price;
		this.updatedAt = ms;
		const t = Math.floor(ms / 1000);
		this.s5.push(t, price);
		this.m1.push(t, price);
	}

	get available() {
		return this.price !== null && Date.now() - this.updatedAt < STALE_MS;
	}
}

// Keeps live prices and recent candles for every asset in memory and emits 'tick' events.
export class MarketHub extends EventEmitter {
	constructor(db, { live = true, log = console } = {}) {
		super();
		this.setMaxListeners(0);
		this.db = db;
		this.live = live;
		this.log = log;
		this.feeds = new Map();
		this.timers = [];
		this.sockets = [];
	}

	async start() {
		await this.reloadAssets();
		if (!this.live) return;
		this.timers.push(setInterval(() => this.stepSims(SIM_TICK_MS / 1000), SIM_TICK_MS));
		this.connectBinance();
	}

	async reloadAssets() {
		const { rows } = await this.db.query('SELECT * FROM assets ORDER BY sort, id');
		for (const row of rows) {
			const existing = this.feeds.get(row.symbol);
			if (existing) {
				existing.row = row;
				continue;
			}
			const feed = new AssetFeed(row);
			this.feeds.set(row.symbol, feed);
			if (row.source.startsWith('sim:')) this.seedSim(feed);
			else if (this.live && row.source.startsWith('binance:')) this.seedBinance(feed).catch((e) => this.log.warn?.(e.message));
		}
	}

	assets() {
		return [...this.feeds.values()].map((f) => ({
			id: f.row.id,
			symbol: f.symbol,
			name: f.row.name,
			kind: f.row.kind,
			payoutPercent: Number(f.row.payout_percent),
			decimals: f.row.price_decimals,
			enabled: f.row.enabled,
			available: f.row.enabled && f.available,
			price: f.price,
		}));
	}

	feed(symbol) {
		return this.feeds.get(symbol);
	}

	quote(symbol) {
		const f = this.feeds.get(symbol);
		return f && f.available ? { price: f.price, at: f.updatedAt } : null;
	}

	candles(symbol, tf = '1m', limit = 300) {
		const f = this.feeds.get(symbol);
		const step = TIMEFRAMES[tf];
		if (!f || !step) return null;
		if (step < 60) return f.s5.aggregate(step, limit);
		return f.m1.aggregate(step, limit);
	}

	// Used by tests and the simulator.
	setPrice(symbol, price, ms = Date.now()) {
		const f = this.feeds.get(symbol);
		if (!f) return;
		f.tick(price, ms);
		this.emit('tick', { s: symbol, p: price, t: ms });
	}

	seedSim(feed) {
		const sim = new SimWalk(parseSim(feed.row.source), hashSeed(feed.symbol));
		feed.sim = sim;
		const now = Math.floor(Date.now() / 1000);
		// One price every 5 s for the last 3 days, then every second for the last 6 hours is too heavy;
		// 5-second resolution is plenty for both series.
		const n = 3 * 24 * 3600 / 5;
		const walk = new SimWalk({ start: sim.anchor, vol: sim.vol * Math.sqrt(5) }, hashSeed(feed.symbol) + 1);
		const points = walk.history(n);
		const shift = sim.price - points[points.length - 1];
		points.forEach((p, i) => {
			const t = now - (n - i) * 5;
			const price = p + shift;
			feed.m1.push(t, price);
			if (n - i <= SEC5_CAPACITY) feed.s5.push(t, price);
		});
		feed.tick(sim.price);
	}

	stepSims(dtSec) {
		const now = Date.now();
		for (const f of this.feeds.values()) {
			if (!f.sim) continue;
			this.setPrice(f.symbol, f.sim.step(dtSec), now);
		}
	}

	async seedBinance(feed) {
		const sym = feed.row.source.split(':')[1].toUpperCase();
		const get = async (interval, limit) => {
			const res = await fetch(`${BINANCE_REST}/klines?symbol=${sym}&interval=${interval}&limit=${limit}`, {
				signal: AbortSignal.timeout(10000),
			});
			if (!res.ok) throw new Error(`binance ${sym} ${interval}: HTTP ${res.status}`);
			return (await res.json()).map((k) => ({ t: Math.floor(k[0] / 1000), o: +k[1], h: +k[2], l: +k[3], c: +k[4] }));
		};
		const m1 = await get('1m', 1000);
		feed.m1.load(m1);
		const s1 = await get('1s', 1000);
		const s5 = new CandleSeries(5, SEC5_CAPACITY);
		for (const c of s1) {
			s5.push(c.t, c.o);
			s5.push(c.t, c.h);
			s5.push(c.t, c.l);
			s5.push(c.t, c.c);
		}
		feed.s5.load(s5.items);
		const last = s1[s1.length - 1] || m1[m1.length - 1];
		if (last && feed.price === null) feed.tick(last.c, last.t * 1000);
	}

	connectBinance() {
		const binance = [...this.feeds.values()].filter((f) => f.row.source.startsWith('binance:'));
		if (!binance.length) return;
		const bySource = new Map(binance.map((f) => [f.row.source.split(':')[1].toLowerCase(), f.symbol]));
		const streams = [...bySource.keys()].map((s) => `${s}@aggTrade`).join('/');
		const ws = new WebSocket(`${BINANCE_WS}?streams=${streams}`);
		this.sockets.push(ws);
		let lastEmit = new Map();
		ws.on('message', (buf) => {
			try {
				const msg = JSON.parse(buf);
				const symbol = bySource.get(msg.stream.split('@')[0]);
				const price = Number(msg.data.p);
				const ms = msg.data.T || Date.now();
				const f = this.feeds.get(symbol);
				f.tick(price, ms);
				// Busy pairs trade hundreds of times a second; four updates a second are enough for clients.
				if (ms - (lastEmit.get(symbol) || 0) >= 250) {
					lastEmit.set(symbol, ms);
					this.emit('tick', { s: symbol, p: price, t: ms });
				}
			} catch {
				// ignore malformed frames
			}
		});
		ws.on('error', (err) => this.log.warn?.(`binance ws: ${err.message}`));
		ws.on('close', () => {
			if (this.stopped) return;
			const t = setTimeout(() => this.connectBinance(), 3000);
			this.timers.push(t);
		});
		// Binance drops connections after 24 h; reconnect a bit earlier.
		this.timers.push(setTimeout(() => ws.close(), 23 * 3600 * 1000));
	}

	stop() {
		this.stopped = true;
		this.timers.forEach((t) => clearInterval(t));
		this.sockets.forEach((s) => s.terminate());
	}
}

function hashSeed(s) {
	let h = 2166136261;
	for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
	const day = Math.floor(Date.now() / 86400000);
	return (h ^ day) >>> 0;
}

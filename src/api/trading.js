import { api } from './client';

export const tradingApi = {
	assets: () => api('/market/assets'),
	candles: (symbol, tf, limit = 500) => api(`/market/candles/${encodeURIComponent(symbol)}?tf=${tf}&limit=${limit}`),
	open: (body) => api('/trades', { method: 'POST', body }),
	trades: (params) => api(`/trades?${new URLSearchParams(params)}`),
	stats: (account) => api(`/trades/stats?account=${account}`),
	refillDemo: () => api('/accounts/demo/refill', { method: 'POST' }),
};

// Live prices and trade updates. Reconnects by itself; subscribe() can be called any time.
export function connectMarket({ onMessage, onStatus }) {
	let ws;
	let closed = false;
	let symbols = [];
	let retry = 0;
	let timer;

	const url = () => {
		const base = import.meta.env.VITE_API_URL;
		if (base && /^https?:/.test(base)) return base.replace(/^http/, 'ws') + '/ws';
		return `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/ws`;
	};

	const send = () => {
		if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'subscribe', symbols }));
	};

	const open = () => {
		ws = new WebSocket(url());
		ws.onopen = () => {
			retry = 0;
			onStatus?.('online');
			send();
		};
		ws.onmessage = (e) => {
			try {
				onMessage(JSON.parse(e.data));
			} catch {
				// ignore
			}
		};
		ws.onclose = () => {
			onStatus?.('offline');
			if (closed) return;
			retry = Math.min(retry + 1, 6);
			timer = setTimeout(open, 500 * 2 ** retry);
		};
	};
	open();

	return {
		subscribe(next) {
			symbols = next;
			send();
		},
		// The session cookie is read when the socket opens, so reconnect after sign-in or sign-out.
		reconnect() {
			ws?.close();
		},
		close() {
			closed = true;
			clearTimeout(timer);
			ws?.close();
		},
	};
}

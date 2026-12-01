import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { connectMarket, tradingApi } from '../../api/trading';
import { useAuth } from '../../auth/AuthProvider';

const TradingContext = createContext(null);
const DEFAULT_TABS = ['QBCOIN', 'BTCUSDT', 'EURUSD'];

const load = (key, fallback) => {
	try {
		const v = JSON.parse(localStorage.getItem(key));
		return v ?? fallback;
	} catch {
		return fallback;
	}
};
const save = (key, value) => {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// ignore
	}
};

// Prices change several times a second; components subscribe to one symbol instead of re-rendering the page.
class PriceStore {
	constructor() {
		this.prices = new Map();
		this.listeners = new Map();
		this.tickListeners = new Set();
	}
	get(symbol) {
		return this.prices.get(symbol);
	}
	set(symbol, p, t) {
		const v = { p, t };
		this.prices.set(symbol, v);
		this.listeners.get(symbol)?.forEach((cb) => cb());
		this.tickListeners.forEach((cb) => cb(symbol, v));
	}
	subscribe(symbol, cb) {
		if (!this.listeners.has(symbol)) this.listeners.set(symbol, new Set());
		this.listeners.get(symbol).add(cb);
		return () => this.listeners.get(symbol).delete(cb);
	}
	onTick(cb) {
		this.tickListeners.add(cb);
		return () => this.tickListeners.delete(cb);
	}
}

export function TradingProvider({ children }) {
	const { user, setUser } = useAuth();
	const [assets, setAssets] = useState([]);
	const [config, setConfig] = useState({ durations: [60], limits: { min: 1, max: 10000 }, timeframes: ['1m'] });
	const [tabs, setTabs] = useState(() => load('qb.tabs', DEFAULT_TABS));
	const [active, setActive] = useState(() => load('qb.active', DEFAULT_TABS[0]));
	const [account, setAccountState] = useState(() => load('qb.account', 'demo'));
	const [openTrades, setOpenTrades] = useState([]);
	const [history, setHistory] = useState([]);
	const [toasts, setToasts] = useState([]);
	const [status, setStatus] = useState('connecting');
	const store = useMemo(() => new PriceStore(), []);
	const conn = useRef(null);

	const balances = useMemo(() => {
		const out = { demo: 0, real: 0 };
		user?.accounts?.forEach((a) => (out[a.type] = a.balance));
		return out;
	}, [user]);

	const setBalance = useCallback(
		(type, balance) =>
			setUser((u) => (u ? { ...u, accounts: u.accounts.map((a) => (a.type === type ? { ...a, balance } : a)) } : u)),
		[setUser],
	);

	const pushToast = useCallback((toast) => {
		const id = Math.random().toString(36).slice(2);
		setToasts((list) => [...list.slice(-3), { id, ...toast }]);
		setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), toast.ttl || 5000);
	}, []);

	const onMessage = useCallback(
		(msg) => {
			if (msg.type === 'tick') store.set(msg.s, msg.p, msg.t);
			else if (msg.type === 'balance') setBalance(msg.account, msg.balance);
			else if (msg.type === 'trade') {
				const t = msg.trade;
				if (msg.balance !== null && msg.balance !== undefined) setBalance(t.account, msg.balance);
				if (t.status === 'open') {
					setOpenTrades((list) => (list.some((x) => x.id === t.id) ? list : [t, ...list]));
				} else {
					setOpenTrades((list) => list.filter((x) => x.id !== t.id));
					setHistory((list) => [t, ...list.filter((x) => x.id !== t.id)].slice(0, 100));
					pushToast({ kind: 'closed', trade: t, ttl: 6000 });
				}
			}
		},
		[store, setBalance, pushToast],
	);

	// Assets and prices
	useEffect(() => {
		let cancelled = false;
		tradingApi.assets().then((res) => {
			if (cancelled) return;
			setAssets(res.assets);
			setConfig({ durations: res.durations, limits: res.limits, timeframes: res.timeframes });
			res.assets.forEach((a) => a.price !== null && store.set(a.symbol, a.price, Date.now()));
			// Drop saved tabs for assets that no longer exist.
			const known = new Set(res.assets.map((a) => a.symbol));
			setTabs((t) => {
				const next = t.filter((s) => known.has(s));
				return next.length ? next : res.assets.slice(0, 3).map((a) => a.symbol);
			});
			setActive((s) => (known.has(s) ? s : res.assets[0]?.symbol));
		});
		return () => {
			cancelled = true;
		};
	}, [store]);

	useEffect(() => {
		conn.current = connectMarket({ onMessage, onStatus: setStatus });
		return () => conn.current.close();
	}, [onMessage]);

	useEffect(() => {
		conn.current?.subscribe([...new Set([...tabs, active, ...openTrades.map((t) => t.asset)])]);
	}, [tabs, active, openTrades]);

	// The socket learns who the user is when it connects.
	const userId = user?.id;
	useEffect(() => {
		conn.current?.reconnect();
	}, [userId]);

	// Trades
	useEffect(() => {
		if (!userId) return;
		tradingApi.trades({ status: 'open', limit: 100 }).then((r) => setOpenTrades(r.trades)).catch(() => {});
		tradingApi.trades({ status: 'closed', limit: 50 }).then((r) => setHistory(r.trades)).catch(() => {});
	}, [userId]);

	useEffect(() => save('qb.tabs', tabs), [tabs]);
	useEffect(() => save('qb.active', active), [active]);

	const setAccount = useCallback((a) => {
		setAccountState(a);
		save('qb.account', a);
	}, []);

	const openTab = useCallback((symbol) => {
		setTabs((t) => (t.includes(symbol) ? t : [...t, symbol].slice(-8)));
		setActive(symbol);
	}, []);

	const closeTab = useCallback(
		(symbol) => {
			setTabs((t) => {
				if (t.length <= 1) return t;
				const next = t.filter((s) => s !== symbol);
				if (symbol === active) setActive(next[Math.max(0, t.indexOf(symbol) - 1)]);
				return next;
			});
		},
		[active],
	);

	const placeTrade = useCallback(
		async ({ direction, amount, duration }) => {
			const res = await tradingApi.open({ symbol: active, direction, amount, duration, account });
			setOpenTrades((list) => (list.some((x) => x.id === res.trade.id) ? list : [res.trade, ...list]));
			setBalance(account, res.balance);
			pushToast({ kind: 'opened', trade: res.trade, ttl: 3500 });
			return res.trade;
		},
		[active, account, setBalance, pushToast],
	);

	const refillDemo = useCallback(async () => {
		const { balance } = await tradingApi.refillDemo();
		setBalance('demo', balance);
	}, [setBalance]);

	const value = {
		assets,
		assetsBySymbol: useMemo(() => Object.fromEntries(assets.map((a) => [a.symbol, a])), [assets]),
		config,
		tabs,
		active,
		setActive,
		openTab,
		closeTab,
		account,
		setAccount,
		balances,
		openTrades,
		history,
		toasts,
		dismissToast: (id) => setToasts((l) => l.filter((t) => t.id !== id)),
		placeTrade,
		refillDemo,
		status,
		store,
	};
	return <TradingContext.Provider value={value}>{children}</TradingContext.Provider>;
}

export const useTrading = () => useContext(TradingContext);

export function usePrice(symbol) {
	const { store } = useTrading();
	return useSyncExternalStore(
		useCallback((cb) => store.subscribe(symbol, cb), [store, symbol]),
		() => store.get(symbol),
	);
}

// Re-render every `ms` (for countdowns).
export function useNow(ms = 1000) {
	const [now, setNow] = useState(Date.now());
	useEffect(() => {
		const t = setInterval(() => setNow(Date.now()), ms);
		return () => clearInterval(t);
	}, [ms]);
	return now;
}

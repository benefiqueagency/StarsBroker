export const fmtMoney = (n, { sign = false } = {}) => {
	if (n === null || n === undefined || Number.isNaN(n)) return '—';
	const s = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
	const prefix = n < 0 ? '-' : sign && n > 0 ? '+' : '';
	return `${prefix}$${s}`;
};

export const fmtPrice = (p, decimals = 2) =>
	p === null || p === undefined
		? '—'
		: Number(p).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export const fmtDuration = (sec) => {
	if (sec < 60) return `${sec}s`;
	if (sec < 3600) return `${sec / 60}m`;
	return `${sec / 3600}h`;
};

export const fmtClock = (ms) => {
	const s = Math.max(0, Math.ceil(ms / 1000));
	const h = Math.floor(s / 3600);
	const m = Math.floor((s % 3600) / 60);
	const ss = String(s % 60).padStart(2, '0');
	return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${String(m).padStart(2, '0')}:${ss}`;
};

const pad = (n) => String(n).padStart(2, '0');

export const fmtTime = (d) => {
	const x = new Date(d);
	return `${pad(x.getHours())}:${pad(x.getMinutes())}:${pad(x.getSeconds())}`;
};

export const fmtHM = (d) => {
	const x = new Date(d);
	return `${pad(x.getHours())}:${pad(x.getMinutes())}`;
};

export const fmtDate = (d) => {
	const x = new Date(d);
	return `${pad(x.getDate())}.${pad(x.getMonth() + 1)}.${x.getFullYear()}`;
};

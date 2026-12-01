// Thin wrapper over fetch for the Quberan API. The session lives in an httpOnly cookie.
const BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
	constructor(status, code, data) {
		super(code);
		this.status = status;
		this.code = code;
		this.data = data;
	}
}

export async function api(path, { method = 'GET', body, signal } = {}) {
	let res;
	try {
		res = await fetch(`${BASE}${path}`, {
			method,
			signal,
			credentials: 'include',
			headers: body !== undefined && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : undefined,
			body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
		});
	} catch (err) {
		if (err.name === 'AbortError') throw err;
		throw new ApiError(0, 'network_error');
	}
	const data = res.headers.get('content-type')?.includes('json') ? await res.json() : null;
	if (!res.ok) throw new ApiError(res.status, data?.error || 'server_error', data);
	return data;
}

export const authApi = {
	me: () => api('/me'),
	login: (body) => api('/auth/login', { method: 'POST', body }),
	register: (body) => api('/auth/register', { method: 'POST', body }),
	logout: () => api('/auth/logout', { method: 'POST' }),
	check: (params) => api(`/auth/check?${new URLSearchParams(params)}`),
	verifyEmail: (token) => api('/auth/verify-email', { method: 'POST', body: { token } }),
	resendVerification: () => api('/auth/resend-verification', { method: 'POST' }),
	forgotPassword: (email) => api('/auth/forgot-password', { method: 'POST', body: { email } }),
	resetPassword: (token, password) => api('/auth/reset-password', { method: 'POST', body: { token, password } }),
	changePassword: (currentPassword, newPassword) =>
		api('/me/password', { method: 'POST', body: { currentPassword, newPassword } }),
	updateMe: (body) => api('/me', { method: 'PATCH', body }),
};

const fileBody = (file) => {
	const fd = new FormData();
	fd.append('file', file);
	return fd;
};
const qs = (params = {}) => {
	const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''));
	const s = new URLSearchParams(clean).toString();
	return s ? `?${s}` : '';
};

export const cabinetApi = {
	uploadAvatar: (file) => api('/me/avatar', { method: 'POST', body: fileBody(file) }),
	removeAvatar: () => api('/me/avatar', { method: 'DELETE' }),
	kyc: () => api('/kyc'),
	uploadKyc: (kind, file) => api(`/kyc/documents/${kind}`, { method: 'POST', body: fileBody(file) }),
	submitKyc: () => api('/kyc/submit', { method: 'POST' }),
	tickets: () => api('/tickets'),
	ticket: (id) => api(`/tickets/${id}`),
	createTicket: (body) => api('/tickets', { method: 'POST', body }),
	replyTicket: (id, message) => api(`/tickets/${id}/messages`, { method: 'POST', body: { message } }),
	closeTicket: (id) => api(`/tickets/${id}/close`, { method: 'POST' }),
	transactions: (params) => api(`/transactions${qs(params)}`),
	withdraw: (body) => api('/withdrawals', { method: 'POST', body }),
	cancelWithdrawal: (id) => api(`/withdrawals/${id}/cancel`, { method: 'POST' }),
	trades: (params) => api(`/trades${qs(params)}`),
	stats: (account) => api(`/trades/stats${qs({ account })}`),
	leaders: (period) => api(`/leaders${qs({ period })}`),
};

export const adminApi = {
	stats: () => api('/admin/stats'),
	users: (params) => api(`/admin/users${qs(params)}`),
	user: (id) => api(`/admin/users/${id}`),
	updateUser: (id, body) => api(`/admin/users/${id}`, { method: 'PATCH', body }),
	changeBalance: (id, body) => api(`/admin/users/${id}/balance`, { method: 'POST', body }),
	decideKyc: (id, decision, note) => api(`/admin/users/${id}/kyc`, { method: 'POST', body: { decision, note } }),
	documentUrl: (id, kind) => `${BASE}/admin/users/${id}/documents/${kind}`,
	tickets: (params) => api(`/admin/tickets${qs(params)}`),
	ticket: (id) => api(`/admin/tickets/${id}`),
	replyTicket: (id, message) => api(`/admin/tickets/${id}/messages`, { method: 'POST', body: { message } }),
	closeTicket: (id) => api(`/admin/tickets/${id}/close`, { method: 'POST' }),
	withdrawals: (params) => api(`/admin/withdrawals${qs(params)}`),
	decideWithdrawal: (id, decision, note) => api(`/admin/withdrawals/${id}`, { method: 'POST', body: { decision, note } }),
	trades: (params) => api(`/admin/trades${qs(params)}`),
	assets: () => api('/admin/assets'),
	updateAsset: (symbol, body) => api(`/admin/assets/${symbol}`, { method: 'PATCH', body }),
	log: (params) => api(`/admin/log${qs(params)}`),
};

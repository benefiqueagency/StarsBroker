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
			headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
			body: body !== undefined ? JSON.stringify(body) : undefined,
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

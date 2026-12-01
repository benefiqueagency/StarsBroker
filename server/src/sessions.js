import config from './config.js';
import { hashToken, randomToken } from './security.js';

export const SESSION_COOKIE = 'qb_session';
const DAY = 24 * 60 * 60 * 1000;
const LONG = 30 * DAY;
const SHORT = 1 * DAY;

export async function createSession(db, reply, req, userId, remember) {
	const token = randomToken();
	const ttl = remember ? LONG : SHORT;
	await db.query(
		`INSERT INTO sessions (user_id, token_hash, expires_at, user_agent, ip)
		 VALUES ($1, $2, now() + $3 * interval '1 millisecond', $4, $5)`,
		[userId, hashToken(token), ttl, (req.headers['user-agent'] || '').slice(0, 300), req.ip],
	);
	reply.setCookie(SESSION_COOKIE, token, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: config.cookieSecure,
		// Without "remember me" the cookie dies with the browser.
		...(remember ? { maxAge: LONG / 1000 } : {}),
	});
}

export async function destroySession(db, req, reply) {
	const token = req.cookies[SESSION_COOKIE];
	if (token) await db.query('DELETE FROM sessions WHERE token_hash = $1', [hashToken(token)]);
	reply.clearCookie(SESSION_COOKIE, { path: '/' });
}

export async function loadSessionUser(db, req) {
	const token = req.cookies[SESSION_COOKIE];
	if (!token) return null;
	const { rows } = await db.query(
		`SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
		 WHERE s.token_hash = $1 AND s.expires_at > now() AND u.blocked_at IS NULL`,
		[hashToken(token)],
	);
	return rows[0] || null;
}

import bcrypt from 'bcryptjs';
import { z } from 'zod';
import config from '../config.js';
import { withTransaction } from '../db.js';
import { buildEmail } from '../emails.js';
import { HttpError, hashToken, randomToken } from '../security.js';
import { createSession, destroySession } from '../sessions.js';

const email = z.string().trim().toLowerCase().email().max(254);
const password = z.string().min(8).max(128);
const username = z
	.string()
	.trim()
	.regex(/^[A-Za-z0-9_]{3,20}$/);
const lang = z.enum(['en', 'ru']).default('en');

const registerBody = z.object({
	username,
	email,
	password,
	lang,
	acceptTerms: z.literal(true),
	remember: z.boolean().default(true),
});
const loginBody = z.object({ email, password: z.string().min(1).max(128), remember: z.boolean().default(false) });
const tokenBody = z.object({ token: z.string().min(10).max(200) });
const resetBody = z.object({ token: z.string().min(10).max(200), password });

const VERIFY_TTL_H = 24;
const RESET_TTL_H = 1;

export async function issueEmailToken(db, mailer, user, purpose) {
	const token = randomToken();
	const hours = purpose === 'verify' ? VERIFY_TTL_H : RESET_TTL_H;
	// Older unused links of the same kind stop working once a new one is sent.
	await db.query(`UPDATE email_tokens SET used_at = now() WHERE user_id = $1 AND purpose = $2 AND used_at IS NULL`, [
		user.id,
		purpose,
	]);
	await db.query(
		`INSERT INTO email_tokens (user_id, purpose, token_hash, expires_at)
		 VALUES ($1, $2, $3, now() + $4 * interval '1 hour')`,
		[user.id, purpose, hashToken(token), hours],
	);
	const mail = buildEmail(purpose, { lang: user.lang, token, username: user.username });
	await mailer.send({ to: user.email, subject: mail.subject, html: mail.html, text: mail.text });
	return token;
}

async function consumeEmailToken(client, token, purpose) {
	const { rows } = await client.query(
		`UPDATE email_tokens SET used_at = now()
		 WHERE token_hash = $1 AND purpose = $2 AND used_at IS NULL AND expires_at > now()
		 RETURNING user_id`,
		[hashToken(token), purpose],
	);
	if (!rows[0]) throw new HttpError(400, 'invalid_token');
	return rows[0].user_id;
}

export default async function authRoutes(app) {
	const { db, mailer } = app;
	const strict = { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } };

	app.post('/register', strict, async (req, reply) => {
		const body = registerBody.parse(req.body);
		const passwordHash = await bcrypt.hash(body.password, 10);
		let user;
		try {
			user = await withTransaction(db, async (client) => {
				const { rows } = await client.query(
					`INSERT INTO users (email, username, password_hash, lang) VALUES ($1, $2, $3, $4) RETURNING *`,
					[body.email, body.username, passwordHash, body.lang],
				);
				await client.query(
					`INSERT INTO accounts (user_id, type, balance) VALUES ($1, 'demo', $2), ($1, 'real', 0)`,
					[rows[0].id, config.demoBalance],
				);
				return rows[0];
			});
		} catch (err) {
			if (err.code === '23505') {
				throw new HttpError(409, err.constraint === 'users_email_key' ? 'email_taken' : 'username_taken');
			}
			throw err;
		}
		await createSession(db, reply, req, user.id, body.remember);
		try {
			await issueEmailToken(db, mailer, user, 'verify');
		} catch (err) {
			req.log.error(err, 'verification email failed');
		}
		return reply.code(201).send({ ok: true });
	});

	app.post('/login', strict, async (req, reply) => {
		const body = loginBody.parse(req.body);
		const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [body.email]);
		const user = rows[0];
		// Compare against a dummy hash too, so a missing user takes as long as a wrong password.
		const ok = await bcrypt.compare(body.password, user?.password_hash || '$2b$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv');
		if (!user || !ok) throw new HttpError(401, 'invalid_credentials');
		if (user.blocked_at) throw new HttpError(403, 'blocked');
		await createSession(db, reply, req, user.id, body.remember);
		return { ok: true };
	});

	app.post('/logout', async (req, reply) => {
		await destroySession(db, req, reply);
		return { ok: true };
	});

	app.get('/check', async (req) => {
		const q = z.object({ email: email.optional(), username: username.optional() }).parse(req.query);
		const out = {};
		if (q.email) out.emailTaken = (await db.query('SELECT 1 FROM users WHERE email = $1', [q.email])).rowCount > 0;
		if (q.username)
			out.usernameTaken = (await db.query('SELECT 1 FROM users WHERE username = $1', [q.username])).rowCount > 0;
		return out;
	});

	app.post('/verify-email', strict, async (req) => {
		const { token } = tokenBody.parse(req.body);
		await withTransaction(db, async (client) => {
			const userId = await consumeEmailToken(client, token, 'verify');
			await client.query('UPDATE users SET email_verified_at = COALESCE(email_verified_at, now()) WHERE id = $1', [
				userId,
			]);
		});
		return { ok: true };
	});

	app.post('/resend-verification', strict, async (req) => {
		const user = await app.requireUser(req);
		if (user.email_verified_at) return { ok: true, alreadyVerified: true };
		await issueEmailToken(db, mailer, user, 'verify');
		return { ok: true };
	});

	app.post('/forgot-password', strict, async (req) => {
		const body = z.object({ email }).parse(req.body);
		const { rows } = await db.query('SELECT * FROM users WHERE email = $1 AND blocked_at IS NULL', [body.email]);
		// Same answer whether or not the email exists, so the form can't be used to look up users.
		if (rows[0]) await issueEmailToken(db, mailer, rows[0], 'reset');
		return { ok: true };
	});

	app.post('/reset-password', strict, async (req) => {
		const body = resetBody.parse(req.body);
		const passwordHash = await bcrypt.hash(body.password, 10);
		await withTransaction(db, async (client) => {
			const userId = await consumeEmailToken(client, body.token, 'reset');
			// The link came from the mailbox, so the email is confirmed as well.
			await client.query(
				`UPDATE users SET password_hash = $2, email_verified_at = COALESCE(email_verified_at, now()), updated_at = now()
				 WHERE id = $1`,
				[userId, passwordHash],
			);
			await client.query('DELETE FROM sessions WHERE user_id = $1', [userId]);
		});
		return { ok: true };
	});
}

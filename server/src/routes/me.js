import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { HttpError, hashToken } from '../security.js';
import { serializeMe } from '../serializers.js';
import { SESSION_COOKIE } from '../sessions.js';

export default async function meRoutes(app) {
	const { db } = app;

	app.get('/', async (req) => {
		const user = await app.requireUser(req);
		return serializeMe(db, user);
	});

	app.patch('/', async (req) => {
		const user = await app.requireUser(req);
		const body = z
			.object({
				lang: z.enum(['en', 'ru']).optional(),
			})
			.parse(req.body);
		const { rows } = await db.query(
			`UPDATE users SET lang = COALESCE($2, lang), updated_at = now() WHERE id = $1 RETURNING *`,
			[user.id, body.lang ?? null],
		);
		return serializeMe(db, rows[0]);
	});

	app.post('/password', { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } }, async (req) => {
		const user = await app.requireUser(req);
		const body = z
			.object({ currentPassword: z.string().min(1).max(128), newPassword: z.string().min(8).max(128) })
			.parse(req.body);
		if (!(await bcrypt.compare(body.currentPassword, user.password_hash))) {
			throw new HttpError(400, 'wrong_password');
		}
		const hash = await bcrypt.hash(body.newPassword, 10);
		await db.query('UPDATE users SET password_hash = $2, updated_at = now() WHERE id = $1', [user.id, hash]);
		// Sign out every other device, keep this one.
		await db.query('DELETE FROM sessions WHERE user_id = $1 AND token_hash <> $2', [
			user.id,
			hashToken(req.cookies[SESSION_COOKIE]),
		]);
		return { ok: true };
	});
}

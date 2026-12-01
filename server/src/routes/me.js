import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { HttpError, hashToken } from '../security.js';
import { serializeMe } from '../serializers.js';
import { SESSION_COOKIE } from '../sessions.js';
import { readUpload, removeFile, saveFile } from '../uploads.js';

const text = (max) =>
	z
		.string()
		.trim()
		.max(max)
		.transform((v) => v || null);

const profileBody = z.object({
	lang: z.enum(['en', 'ru']).optional(),
	fullName: text(120).optional(),
	country: text(60).optional(),
	phone: z
		.string()
		.trim()
		.max(24)
		.regex(/^$|^\+?[\d\s()-]{6,24}$/)
		.transform((v) => v || null)
		.optional(),
	birthDate: z
		.string()
		.regex(/^$|^\d{4}-\d{2}-\d{2}$/)
		.transform((v) => v || null)
		.optional(),
});

const COLUMNS = { lang: 'lang', fullName: 'full_name', country: 'country', phone: 'phone', birthDate: 'birth_date' };
// Identity fields are frozen while documents are being checked and after approval.
const IDENTITY = ['fullName', 'country', 'birthDate'];
const dateOnly = (d) => (d ? new Date(d).toISOString().slice(0, 10) : null);

export default async function meRoutes(app) {
	const { db } = app;

	app.get('/', async (req) => {
		const user = await app.requireUser(req);
		return serializeMe(db, user);
	});

	app.patch('/', async (req) => {
		const user = await app.requireUser(req);
		const body = profileBody.parse(req.body);
		if (['pending', 'approved'].includes(user.kyc_status)) {
			const current = { fullName: user.full_name, country: user.country, birthDate: dateOnly(user.birth_date) };
			if (IDENTITY.some((k) => k in body && body[k] !== current[k])) throw new HttpError(409, 'kyc_locked');
		}
		const sets = [];
		const args = [user.id];
		for (const [k, col] of Object.entries(COLUMNS)) {
			if (k in body) sets.push(`${col} = $${args.push(body[k])}`);
		}
		if (!sets.length) return serializeMe(db, user);
		const { rows } = await db.query(
			`UPDATE users SET ${sets.join(', ')}, updated_at = now() WHERE id = $1 RETURNING *`,
			args,
		);
		return serializeMe(db, rows[0]);
	});

	app.post('/avatar', { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } }, async (req) => {
		const user = await app.requireUser(req);
		const { buf, mime } = await readUpload(req, { maxBytes: 3 * 1024 * 1024 });
		const file = await saveFile('avatars', buf, mime);
		const { rows } = await db.query('UPDATE users SET avatar_file = $2, updated_at = now() WHERE id = $1 RETURNING *', [
			user.id,
			file,
		]);
		await removeFile(user.avatar_file);
		return serializeMe(db, rows[0]);
	});

	app.delete('/avatar', async (req) => {
		const user = await app.requireUser(req);
		const { rows } = await db.query('UPDATE users SET avatar_file = NULL WHERE id = $1 RETURNING *', [user.id]);
		await removeFile(user.avatar_file);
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

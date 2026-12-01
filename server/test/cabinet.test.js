import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import config from '../src/config.js';
import { settleDue } from '../src/trading.js';
import { cookieFrom, setup } from './helpers.js';

let app, db, user, admin;
const PNG = Buffer.from(
	'89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a5c10000000049454e44ae426082',
	'hex',
);

const register = async (username) => {
	const res = await app.inject({
		method: 'POST',
		url: '/api/auth/register',
		payload: { username, email: `${username}@example.com`, password: 'password123', acceptTerms: true },
	});
	return cookieFrom(res);
};

before(async () => {
	config.uploadDir = await mkdtemp(path.join(os.tmpdir(), 'qb-up-'));
	({ app, db } = await setup());
	user = await register('trader');
	admin = await register('boss');
	await db.query(`UPDATE users SET role = 'admin' WHERE username = 'boss'`);
});
after(() => app.close());

const call = (cookie, method, url, payload) => app.inject({ method, url, headers: { cookie }, payload });

function multipart(buf, name = 'photo.png') {
	const boundary = 'qbboundary';
	const head = `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${name}"\r\nContent-Type: image/png\r\n\r\n`;
	return {
		payload: Buffer.concat([Buffer.from(head), buf, Buffer.from(`\r\n--${boundary}--\r\n`)]),
		headers: { 'content-type': `multipart/form-data; boundary=${boundary}` },
	};
}
const upload = (cookie, url, buf) => {
	const m = multipart(buf);
	return app.inject({ method: 'POST', url, payload: m.payload, headers: { ...m.headers, cookie } });
};

const userId = async (name) => (await db.query('SELECT id FROM users WHERE username = $1', [name])).rows[0].id;

test('profile can be edited and an avatar uploaded', async () => {
	const res = await call(user, 'PATCH', '/api/me', { fullName: 'Ann Smith', country: 'Spain', birthDate: '1990-05-01', phone: '+34 600 000 000' });
	assert.equal(res.statusCode, 200);
	assert.equal(res.json().user.fullName, 'Ann Smith');
	assert.equal((await call(user, 'PATCH', '/api/me', { phone: 'call me' })).statusCode, 400);

	assert.equal((await upload(user, '/api/me/avatar', Buffer.from('not an image at all'))).statusCode, 400);
	const up = await upload(user, '/api/me/avatar', PNG);
	assert.equal(up.statusCode, 200);
	const url = up.json().user.avatarUrl;
	assert.match(url, /^\/api\/files\/avatar\/\d+/);
	const file = await app.inject({ url });
	assert.equal(file.statusCode, 200);
	assert.equal(file.headers['content-type'], 'image/png');
});

test('KYC: upload, submit, admin approves, identity locks', async () => {
	assert.equal((await call(user, 'POST', '/api/kyc/submit')).json().error, 'documents_missing');
	assert.equal((await upload(user, '/api/kyc/documents/id_front', PNG)).statusCode, 200);
	assert.equal((await upload(user, '/api/kyc/documents/selfie', PNG)).statusCode, 200);
	const sub = await call(user, 'POST', '/api/kyc/submit');
	assert.equal(sub.json().user.kyc.status, 'pending');
	assert.equal((await call(user, 'PATCH', '/api/me', { fullName: 'Someone Else' })).json().error, 'kyc_locked');

	// Only admins see the queue and documents.
	assert.equal((await call(user, 'GET', '/api/admin/users?kyc=pending')).statusCode, 403);
	const queue = (await call(admin, 'GET', '/api/admin/users?kyc=pending')).json();
	assert.equal(queue.users.length, 1);
	const id = queue.users[0].id;
	const doc = await call(admin, 'GET', `/api/admin/users/${id}/documents/selfie`);
	assert.equal(doc.statusCode, 200);
	assert.equal((await call(admin, 'POST', `/api/admin/users/${id}/kyc`, { decision: 'approve' })).statusCode, 200);
	assert.equal((await call(user, 'GET', '/api/kyc')).json().status, 'approved');
});

test('admin tops up the real account; withdrawal holds money and reject returns it', async () => {
	const id = await userId('trader');
	const top = await call(admin, 'POST', `/api/admin/users/${id}/balance`, { kind: 'deposit', amount: 500, note: 'bank transfer' });
	assert.equal(top.statusCode, 200);
	assert.equal(top.json().balance, 500);
	assert.equal((await call(admin, 'POST', `/api/admin/users/${id}/balance`, { kind: 'adjustment', amount: -600 })).json().error, 'insufficient_funds');

	const w = await call(user, 'POST', '/api/withdrawals', { amount: 200, method: 'card', details: '4444 **** 1111' });
	assert.equal(w.statusCode, 201);
	assert.equal(w.json().balance, 300);
	assert.equal((await call(user, 'POST', '/api/withdrawals', { amount: 400, method: 'card', details: 'x1234' })).json().error, 'insufficient_funds');

	const pending = (await call(admin, 'GET', '/api/admin/withdrawals?status=pending')).json().withdrawals;
	assert.equal(pending.length, 1);
	const rej = await call(admin, 'POST', `/api/admin/withdrawals/${pending[0].id}`, { decision: 'reject', note: 'wrong card' });
	assert.equal(rej.json().transaction.status, 'rejected');
	const me = (await call(user, 'GET', '/api/me')).json().user;
	assert.equal(me.accounts.find((a) => a.type === 'real').balance, 500);

	const tx = (await call(user, 'GET', '/api/transactions')).json().transactions;
	assert.deepEqual(tx.map((t) => t.kind), ['withdrawal', 'deposit']);
});

test('withdrawal needs approved KYC', async () => {
	const other = await register('newbie');
	assert.equal((await call(other, 'POST', '/api/withdrawals', { amount: 20, method: 'crypto', details: 'TXabc123' })).json().error, 'kyc_required');
});

test('support ticket round trip', async () => {
	const t = await call(user, 'POST', '/api/tickets', { subject: 'Deposit question', message: 'How do I top up my account?' });
	assert.equal(t.statusCode, 201);
	const id = t.json().ticket.id;
	const list = (await call(admin, 'GET', '/api/admin/tickets?status=open')).json().tickets;
	assert.equal(list[0].id, id);
	await call(admin, 'POST', `/api/admin/tickets/${id}/messages`, { message: 'Write to us, we will send the details.' });
	const view = (await call(user, 'GET', `/api/tickets/${id}`)).json();
	assert.equal(view.ticket.status, 'answered');
	assert.deepEqual(view.messages.map((m) => m.staff), [false, true]);
	// Someone else's ticket is not visible.
	const other = await register('nosy');
	assert.equal((await call(other, 'GET', `/api/tickets/${id}`)).statusCode, 404);
	await call(user, 'POST', `/api/tickets/${id}/close`);
	assert.equal((await call(user, 'POST', `/api/tickets/${id}/messages`, { message: 'hi' })).json().error, 'ticket_closed');
});

test('leaders come from real trades only; admin edits payout and VIP status', async () => {
	app.market.setPrice('EURUSD', 1.1);
	const open = (account) => call(user, 'POST', '/api/trades', { symbol: 'EURUSD', direction: 'up', amount: 100, duration: 60, account });
	assert.equal((await open('real')).statusCode, 201);
	assert.equal((await open('demo')).statusCode, 201);
	await db.query(`UPDATE trades SET expires_at = now() - interval '1 second' WHERE status = 'open'`);
	app.market.setPrice('EURUSD', 1.2);
	await settleDue(db, app.market);
	const { leaders } = (await app.inject({ url: '/api/leaders?period=day' })).json();
	assert.equal(leaders.length, 1);
	assert.equal(leaders[0].name, 'tra***');
	assert.equal(leaders[0].profit, 82);

	const id = await userId('trader');
	assert.equal((await call(admin, 'PATCH', `/api/admin/users/${id}`, { status: 'vip' })).json().user.status, 'vip');
	assert.equal((await call(admin, 'PATCH', '/api/admin/assets/EURUSD', { payoutPercent: 90 })).statusCode, 200);
	const eur = (await app.inject({ url: '/api/market/assets' })).json().assets.find((a) => a.symbol === 'EURUSD');
	assert.equal(eur.payoutPercent, 90);
	const stats = (await call(admin, 'GET', '/api/admin/stats')).json();
	assert.equal(stats.users, 4);
	assert.ok((await call(admin, 'GET', '/api/admin/log')).json().log.length >= 4);
});

test('a blocked user is signed out', async () => {
	const id = await userId('nosy');
	const cookie = await register('blockme');
	const bid = await userId('blockme');
	await call(admin, 'PATCH', `/api/admin/users/${bid}`, { blocked: true });
	assert.equal((await call(cookie, 'GET', '/api/me')).statusCode, 401);
	assert.ok(id);
});

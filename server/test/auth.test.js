import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { cookieFrom, setup, tokenFrom } from './helpers.js';

let app, outbox;
before(async () => ({ app, outbox } = await setup()));
after(() => app.close());

const user = { username: 'trader_1', email: 'Trader@Example.com', password: 'secret-pass', lang: 'ru', acceptTerms: true };

test('register creates a user with a $10,000 demo account and sends a confirmation email', async () => {
	const res = await app.inject({ method: 'POST', url: '/api/auth/register', payload: user });
	assert.equal(res.statusCode, 201);
	const cookie = cookieFrom(res);
	assert.ok(cookie);

	const me = (await app.inject({ url: '/api/me', headers: { cookie } })).json().user;
	assert.equal(me.email, 'trader@example.com');
	assert.equal(me.emailVerified, false);
	assert.deepEqual(
		me.accounts.map((a) => [a.type, a.balance]),
		[
			['demo', 10000],
			['real', 0],
		],
	);
	assert.equal(outbox.length, 1);
	assert.match(outbox[0].subject, /Подтвердите/);
});

test('duplicate email and username are rejected', async () => {
	let res = await app.inject({ method: 'POST', url: '/api/auth/register', payload: { ...user, username: 'other' } });
	assert.equal(res.statusCode, 409);
	assert.equal(res.json().error, 'email_taken');
	res = await app.inject({ method: 'POST', url: '/api/auth/register', payload: { ...user, email: 'x@example.com' } });
	assert.equal(res.json().error, 'username_taken');
	res = await app.inject({ url: '/api/auth/check?username=TRADER_1&email=nobody@example.com' });
	assert.deepEqual(res.json(), { usernameTaken: true, emailTaken: false });
});

test('registration without accepting the terms fails validation', async () => {
	const res = await app.inject({
		method: 'POST',
		url: '/api/auth/register',
		payload: { ...user, email: 'y@example.com', username: 'yyy', acceptTerms: false },
	});
	assert.equal(res.statusCode, 400);
	assert.equal(res.json().error, 'validation_error');
});

test('email confirmation link works once', async () => {
	const token = tokenFrom(outbox[0]);
	assert.equal((await app.inject({ method: 'POST', url: '/api/auth/verify-email', payload: { token } })).statusCode, 200);
	const again = await app.inject({ method: 'POST', url: '/api/auth/verify-email', payload: { token } });
	assert.equal(again.json().error, 'invalid_token');
});

test('login, me, logout', async () => {
	const bad = await app.inject({
		method: 'POST',
		url: '/api/auth/login',
		payload: { email: user.email, password: 'wrong-pass' },
	});
	assert.equal(bad.statusCode, 401);

	const res = await app.inject({ method: 'POST', url: '/api/auth/login', payload: { email: user.email, password: user.password } });
	assert.equal(res.statusCode, 200);
	const cookie = cookieFrom(res);
	const me = (await app.inject({ url: '/api/me', headers: { cookie } })).json().user;
	assert.equal(me.emailVerified, true);

	await app.inject({ method: 'POST', url: '/api/auth/logout', headers: { cookie } });
	assert.equal((await app.inject({ url: '/api/me', headers: { cookie } })).statusCode, 401);
});

test('password reset sets a new password and signs out old sessions', async () => {
	const login = await app.inject({ method: 'POST', url: '/api/auth/login', payload: { email: user.email, password: user.password } });
	const oldCookie = cookieFrom(login);

	const unknown = await app.inject({ method: 'POST', url: '/api/auth/forgot-password', payload: { email: 'ghost@example.com' } });
	assert.equal(unknown.statusCode, 200);
	const before = outbox.length;
	await app.inject({ method: 'POST', url: '/api/auth/forgot-password', payload: { email: user.email } });
	assert.equal(outbox.length, before + 1);
	const token = tokenFrom(outbox.at(-1));

	const res = await app.inject({ method: 'POST', url: '/api/auth/reset-password', payload: { token, password: 'brand-new-pass' } });
	assert.equal(res.statusCode, 200);
	assert.equal((await app.inject({ url: '/api/me', headers: { cookie: oldCookie } })).statusCode, 401);

	const ok = await app.inject({ method: 'POST', url: '/api/auth/login', payload: { email: user.email, password: 'brand-new-pass' } });
	assert.equal(ok.statusCode, 200);
});

test('change password and language from the cabinet', async () => {
	const login = await app.inject({ method: 'POST', url: '/api/auth/login', payload: { email: user.email, password: 'brand-new-pass' } });
	const cookie = cookieFrom(login);
	let res = await app.inject({
		method: 'POST',
		url: '/api/me/password',
		headers: { cookie },
		payload: { currentPassword: 'nope', newPassword: 'another-pass' },
	});
	assert.equal(res.json().error, 'wrong_password');
	res = await app.inject({
		method: 'POST',
		url: '/api/me/password',
		headers: { cookie },
		payload: { currentPassword: 'brand-new-pass', newPassword: 'another-pass' },
	});
	assert.equal(res.statusCode, 200);
	res = await app.inject({ method: 'PATCH', url: '/api/me', headers: { cookie }, payload: { lang: 'en' } });
	assert.equal(res.json().user.lang, 'en');
});

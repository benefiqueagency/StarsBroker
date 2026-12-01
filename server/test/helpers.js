import { buildApp } from '../src/app.js';
import { createPool } from '../src/db.js';
import { migrate } from '../src/migrate.js';

export const TEST_DB = process.env.TEST_DATABASE_URL || 'postgres://quberan:quberan@127.0.0.1:5432/quberan_test';

export async function setup() {
	const db = createPool(TEST_DB);
	await db.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
	await migrate(db, () => {});
	const outbox = [];
	const mailer = { outbox, send: async (m) => outbox.push(m) };
	const app = await buildApp({ db, mailer, logger: false, live: false, settlement: false });
	await app.startMarket();
	return { app, db, outbox };
}

// Pulls the token out of the link inside the last email.
export const tokenFrom = (mail) => /token=([\w-]+)/.exec(mail.text)[1];

export function cookieFrom(res) {
	const c = res.cookies.find((x) => x.name === 'qb_session');
	return c ? `qb_session=${c.value}` : undefined;
}

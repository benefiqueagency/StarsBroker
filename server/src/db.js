import pg from 'pg';
import config from './config.js';

// Numeric columns come back as strings by default; balances are small enough for JS numbers.
pg.types.setTypeParser(pg.types.builtins.NUMERIC, (v) => (v === null ? null : Number(v)));
pg.types.setTypeParser(pg.types.builtins.INT8, (v) => (v === null ? null : Number(v)));

export function createPool(connectionString = config.databaseUrl) {
	return new pg.Pool({ connectionString, max: 10 });
}

export async function withTransaction(pool, fn) {
	const client = await pool.connect();
	try {
		await client.query('BEGIN');
		const result = await fn(client);
		await client.query('COMMIT');
		return result;
	} catch (err) {
		await client.query('ROLLBACK');
		throw err;
	} finally {
		client.release();
	}
}

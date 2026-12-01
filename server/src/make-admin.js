// Usage: node src/make-admin.js user@example.com
import { createPool } from './db.js';

const email = process.argv[2];
if (!email) {
	console.error('Usage: node src/make-admin.js <email>');
	process.exit(1);
}
const db = createPool();
const { rows } = await db.query(`UPDATE users SET role = 'admin' WHERE email = $1 RETURNING id, username`, [email]);
console.log(rows[0] ? `Admin: #${rows[0].id} ${rows[0].username}` : 'No user with this email');
await db.end();

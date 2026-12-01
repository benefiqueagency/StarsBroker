import config from './config.js';
import { buildApp } from './app.js';
import { migrate } from './migrate.js';

const app = await buildApp();
await migrate(app.db, (m) => app.log.info(m));
await app.startMarket();
await app.listen({ port: config.port, host: config.host });

for (const signal of ['SIGINT', 'SIGTERM']) {
	process.on(signal, async () => {
		await app.close();
		process.exit(0);
	});
}

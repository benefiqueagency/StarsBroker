import { z } from 'zod';
import { TIMEFRAMES } from '../market/candles.js';
import { HttpError } from '../security.js';
import { DURATIONS, MAX_AMOUNT, MIN_AMOUNT } from '../trading.js';

export default async function marketRoutes(app) {
	app.get('/assets', async () => ({
		assets: app.market.assets().filter((a) => a.enabled),
		durations: DURATIONS,
		limits: { min: MIN_AMOUNT, max: MAX_AMOUNT },
		timeframes: Object.keys(TIMEFRAMES),
	}));

	app.get('/candles/:symbol', async (req) => {
		const q = z
			.object({
				tf: z.enum(Object.keys(TIMEFRAMES)).default('1m'),
				limit: z.coerce.number().int().min(1).max(2000).default(300),
			})
			.parse(req.query);
		const candles = app.market.candles(req.params.symbol, q.tf, q.limit);
		if (!candles) throw new HttpError(404, 'unknown_asset');
		return { symbol: req.params.symbol, tf: q.tf, candles };
	});
}

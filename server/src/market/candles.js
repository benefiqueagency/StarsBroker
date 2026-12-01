// Fixed-size OHLC series. Candles are { t (seconds, bucket start), o, h, l, c }.
export class CandleSeries {
	constructor(stepSec, capacity) {
		this.step = stepSec;
		this.capacity = capacity;
		this.items = [];
	}

	bucket(tSec) {
		return Math.floor(tSec / this.step) * this.step;
	}

	push(tSec, price) {
		const b = this.bucket(tSec);
		const last = this.items[this.items.length - 1];
		if (last && last.t === b) {
			last.h = Math.max(last.h, price);
			last.l = Math.min(last.l, price);
			last.c = price;
			return last;
		}
		if (last && b < last.t) return last; // late tick, ignore
		// Fill gaps with flat candles so charts have no holes.
		if (last) {
			for (let t = last.t + this.step; t < b; t += this.step) {
				this.items.push({ t, o: last.c, h: last.c, l: last.c, c: last.c });
			}
		}
		const candle = { t: b, o: last ? last.c : price, h: price, l: price, c: price };
		candle.h = Math.max(candle.h, candle.o);
		candle.l = Math.min(candle.l, candle.o);
		this.items.push(candle);
		if (this.items.length > this.capacity) this.items.splice(0, this.items.length - this.capacity);
		return candle;
	}

	// Replace history wholesale (used when seeding from an exchange or a generator).
	load(candles) {
		this.items = candles.slice(-this.capacity).map((c) => ({ ...c }));
	}

	// Aggregate into a larger step (a multiple of this.step).
	aggregate(stepSec, limit) {
		const out = [];
		for (const c of this.items) {
			const b = Math.floor(c.t / stepSec) * stepSec;
			const last = out[out.length - 1];
			if (last && last.t === b) {
				last.h = Math.max(last.h, c.h);
				last.l = Math.min(last.l, c.l);
				last.c = c.c;
			} else out.push({ t: b, o: c.o, h: c.h, l: c.l, c: c.c });
		}
		return limit ? out.slice(-limit) : out;
	}
}

export const TIMEFRAMES = { '5s': 5, '15s': 15, '30s': 30, '1m': 60, '5m': 300, '15m': 900, '1h': 3600 };

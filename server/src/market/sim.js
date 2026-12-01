// Simulated quotes: a random walk with mild mean reversion around the start price,
// so simulated pairs drift like a real market but never wander off to zero.

export function parseSim(source) {
	const [, start, vol] = source.split(':');
	return { start: Number(start), vol: Number(vol) };
}

// Small deterministic PRNG so the generated history is the same for every server start of the day.
function mulberry32(seed) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function gauss(rand) {
	let u = 0;
	while (u === 0) u = rand();
	return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

export class SimWalk {
	constructor({ start, vol }, seed = Date.now()) {
		this.anchor = start;
		this.price = start;
		this.vol = vol; // absolute move per sqrt(second)
		this.rand = mulberry32(seed);
	}

	step(dtSec) {
		const revert = (this.anchor - this.price) * 0.0008 * dtSec;
		this.price += revert + this.vol * Math.sqrt(dtSec) * gauss(this.rand);
		if (this.price <= this.anchor * 0.2) this.price = this.anchor * 0.2;
		return this.price;
	}

	// Generate past 1-second prices ending at the current price, oldest first.
	history(seconds) {
		const back = new SimWalk({ start: this.anchor, vol: this.vol }, Math.floor(this.rand() * 1e9));
		const points = [];
		for (let i = 0; i < seconds; i++) points.push(back.step(1));
		// Shift so the series ends exactly at the live price.
		const shift = this.price - points[points.length - 1];
		return points.map((p) => p + shift);
	}
}

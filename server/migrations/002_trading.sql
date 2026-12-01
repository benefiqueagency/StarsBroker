CREATE TABLE assets (
	id serial PRIMARY KEY,
	symbol text NOT NULL UNIQUE,
	name text NOT NULL,
	kind text NOT NULL CHECK (kind IN ('crypto', 'forex', 'synthetic')),
	-- Where prices come from: binance:<stream symbol> or sim:<start price>:<volatility per sqrt(second)>
	source text NOT NULL,
	payout_percent numeric(5, 2) NOT NULL DEFAULT 82 CHECK (payout_percent > 0 AND payout_percent < 1000),
	price_decimals int NOT NULL DEFAULT 2,
	enabled boolean NOT NULL DEFAULT true,
	sort int NOT NULL DEFAULT 0
);

INSERT INTO assets (symbol, name, kind, source, payout_percent, price_decimals, sort) VALUES
	('QBCOIN', 'QB Coin', 'synthetic', 'sim:1.736291:0.00018', 85, 6, 1),
	('BTCUSDT', 'Bitcoin', 'crypto', 'binance:btcusdt', 82, 2, 2),
	('ETHUSDT', 'Ethereum', 'crypto', 'binance:ethusdt', 82, 2, 3),
	('SOLUSDT', 'Solana', 'crypto', 'binance:solusdt', 80, 3, 4),
	('XRPUSDT', 'Ripple', 'crypto', 'binance:xrpusdt', 80, 4, 5),
	('LTCUSDT', 'Litecoin', 'crypto', 'binance:ltcusdt', 80, 2, 6),
	('EURUSD', 'EUR/USD', 'forex', 'sim:1.0850:0.000025', 82, 5, 7),
	('GBPUSD', 'GBP/USD', 'forex', 'sim:1.2700:0.00003', 82, 5, 8),
	('USDJPY', 'USD/JPY', 'forex', 'sim:151.20:0.0035', 82, 3, 9),
	('AUDUSD', 'AUD/USD', 'forex', 'sim:0.6550:0.00002', 80, 5, 10),
	('USDCHF', 'USD/CHF', 'forex', 'sim:0.8800:0.00002', 80, 5, 11);

CREATE TABLE trades (
	id bigserial PRIMARY KEY,
	user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	account_id bigint NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
	account_type text NOT NULL CHECK (account_type IN ('demo', 'real')),
	asset_id int NOT NULL REFERENCES assets(id),
	direction text NOT NULL CHECK (direction IN ('up', 'down')),
	amount numeric(18, 2) NOT NULL CHECK (amount > 0),
	payout_percent numeric(5, 2) NOT NULL,
	open_price numeric(24, 8) NOT NULL,
	close_price numeric(24, 8),
	opened_at timestamptz NOT NULL DEFAULT now(),
	expires_at timestamptz NOT NULL,
	closed_at timestamptz,
	status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'won', 'lost', 'draw', 'cancelled')),
	-- Money returned to the balance when the trade closes (0 for a loss).
	payout numeric(18, 2)
);
CREATE INDEX trades_open_idx ON trades (expires_at) WHERE status = 'open';
CREATE INDEX trades_user_idx ON trades (user_id, opened_at DESC);

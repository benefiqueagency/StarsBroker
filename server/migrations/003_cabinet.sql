-- Profile, KYC, support tickets, money movements and admin audit.

ALTER TABLE users
	ADD COLUMN full_name text,
	ADD COLUMN country text,
	ADD COLUMN phone text,
	ADD COLUMN birth_date date,
	ADD COLUMN avatar_file text,
	ADD COLUMN kyc_status text NOT NULL DEFAULT 'none' CHECK (kyc_status IN ('none', 'pending', 'approved', 'rejected')),
	ADD COLUMN kyc_note text,
	ADD COLUMN kyc_submitted_at timestamptz,
	ADD COLUMN ref_by bigint REFERENCES users(id) ON DELETE SET NULL;

CREATE TABLE kyc_documents (
	id bigserial PRIMARY KEY,
	user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	kind text NOT NULL CHECK (kind IN ('id_front', 'id_back', 'selfie', 'address')),
	file text NOT NULL,
	mime text NOT NULL,
	size int NOT NULL,
	created_at timestamptz NOT NULL DEFAULT now(),
	UNIQUE (user_id, kind)
);

CREATE TABLE tickets (
	id bigserial PRIMARY KEY,
	user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	subject text NOT NULL,
	status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'answered', 'closed')),
	created_at timestamptz NOT NULL DEFAULT now(),
	updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX tickets_user_idx ON tickets(user_id, id DESC);
CREATE INDEX tickets_status_idx ON tickets(status, updated_at DESC);

CREATE TABLE ticket_messages (
	id bigserial PRIMARY KEY,
	ticket_id bigint NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
	author_id bigint REFERENCES users(id) ON DELETE SET NULL,
	staff boolean NOT NULL DEFAULT false,
	body text NOT NULL,
	created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ticket_messages_ticket_idx ON ticket_messages(ticket_id, id);

-- Every change of a real balance outside trading: admin top-ups, bonuses, withdrawals.
CREATE TABLE transactions (
	id bigserial PRIMARY KEY,
	user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	account_type text NOT NULL CHECK (account_type IN ('demo', 'real')),
	kind text NOT NULL CHECK (kind IN ('deposit', 'withdrawal', 'bonus', 'adjustment')),
	amount numeric(18, 2) NOT NULL,
	status text NOT NULL DEFAULT 'done' CHECK (status IN ('pending', 'done', 'rejected', 'cancelled')),
	method text,
	details text,
	note text,
	created_by bigint REFERENCES users(id) ON DELETE SET NULL,
	created_at timestamptz NOT NULL DEFAULT now(),
	processed_at timestamptz
);
CREATE INDEX transactions_user_idx ON transactions(user_id, id DESC);
CREATE INDEX transactions_pending_idx ON transactions(status, kind) WHERE status = 'pending';

CREATE TABLE admin_log (
	id bigserial PRIMARY KEY,
	admin_id bigint REFERENCES users(id) ON DELETE SET NULL,
	action text NOT NULL,
	target_user bigint REFERENCES users(id) ON DELETE SET NULL,
	data jsonb,
	created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX trades_closed_real_idx ON trades(closed_at) WHERE account_type = 'real' AND status IN ('won', 'lost');

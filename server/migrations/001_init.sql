CREATE EXTENSION IF NOT EXISTS citext;

CREATE TABLE users (
	id bigserial PRIMARY KEY,
	email citext NOT NULL UNIQUE,
	username citext NOT NULL UNIQUE,
	password_hash text NOT NULL,
	lang text NOT NULL DEFAULT 'en' CHECK (lang IN ('en', 'ru')),
	role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
	status text NOT NULL DEFAULT 'standard' CHECK (status IN ('standard', 'premium', 'vip')),
	email_verified_at timestamptz,
	blocked_at timestamptz,
	created_at timestamptz NOT NULL DEFAULT now(),
	updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE accounts (
	id bigserial PRIMARY KEY,
	user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	type text NOT NULL CHECK (type IN ('demo', 'real')),
	currency text NOT NULL DEFAULT 'USD',
	balance numeric(18, 2) NOT NULL DEFAULT 0 CHECK (balance >= 0),
	created_at timestamptz NOT NULL DEFAULT now(),
	UNIQUE (user_id, type)
);

CREATE TABLE sessions (
	id bigserial PRIMARY KEY,
	user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	token_hash text NOT NULL UNIQUE,
	expires_at timestamptz NOT NULL,
	user_agent text,
	ip text,
	created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_user_idx ON sessions(user_id);

CREATE TABLE email_tokens (
	id bigserial PRIMARY KEY,
	user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	purpose text NOT NULL CHECK (purpose IN ('verify', 'reset')),
	token_hash text NOT NULL UNIQUE,
	expires_at timestamptz NOT NULL,
	used_at timestamptz,
	created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX email_tokens_user_idx ON email_tokens(user_id, purpose);

# Quberan API

Node.js 20+ (Fastify) and PostgreSQL 14+. Sessions are stored in the database and sent as an httpOnly cookie.

## Run locally

```bash
createuser -P quberan && createdb -O quberan quberan   # password: quberan
cd server && npm install
npm run dev            # http://127.0.0.1:4000, migrations run on start
```

The frontend dev server (`npm run dev` in the repo root) proxies `/api` to port 4000.
Without `SMTP_HOST` emails are printed to the API log instead of being sent, so links for email
confirmation and password reset can be copied from there.

## Tests

```bash
createdb -O quberan quberan_test
npm test
```

## Endpoints

| Method | Path | What it does |
| --- | --- | --- |
| POST | /api/auth/register | Create user, demo ($10,000) and real ($0) accounts, sign in, send confirmation email |
| POST | /api/auth/login | Sign in (`remember` keeps the session for 30 days) |
| POST | /api/auth/logout | Sign out |
| GET | /api/auth/check?email=&username= | Is the email or username taken |
| POST | /api/auth/verify-email | Confirm email with the token from the letter |
| POST | /api/auth/resend-verification | Send the confirmation letter again |
| POST | /api/auth/forgot-password | Send a reset link (same answer whether the email exists or not) |
| POST | /api/auth/reset-password | Set a new password with the token, sign out everywhere |
| GET | /api/me | Current user and balances |
| PATCH | /api/me | Change language |
| POST | /api/me/password | Change password, sign out other devices |

## Production

See `deploy/`: a systemd unit (`quberan-api.service`, reads `/etc/quberan/api.env`, example in `.env.example`)
and the nginx `location /api/` block.

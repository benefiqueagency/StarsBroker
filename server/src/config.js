const env = process.env;

const config = {
	env: env.NODE_ENV || 'development',
	port: Number(env.PORT || 4000),
	host: env.HOST || '127.0.0.1',
	databaseUrl: env.DATABASE_URL || 'postgres://quberan:quberan@127.0.0.1:5432/quberan',
	// Public address of the site, used in links inside emails.
	appUrl: (env.APP_URL || 'http://localhost:3000').replace(/\/$/, ''),
	cookieSecure: env.COOKIE_SECURE ? env.COOKIE_SECURE === 'true' : env.NODE_ENV === 'production',
	demoBalance: Number(env.DEMO_BALANCE || 10000),
	// Avatars and KYC documents. Must be writable by the API user.
	uploadDir: env.UPLOAD_DIR || new URL('../uploads', import.meta.url).pathname,
	minWithdrawal: Number(env.MIN_WITHDRAWAL || 10),
	mail: {
		host: env.SMTP_HOST || '',
		port: Number(env.SMTP_PORT || 465),
		secure: env.SMTP_SECURE ? env.SMTP_SECURE === 'true' : true,
		user: env.SMTP_USER || '',
		pass: env.SMTP_PASS || '',
		from: env.MAIL_FROM || 'Quberan <no-reply@quberan.com>',
	},
};

config.isProd = config.env === 'production';

export default config;

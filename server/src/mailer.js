import nodemailer from 'nodemailer';
import config from './config.js';

// Without SMTP settings (local development, tests) emails are kept in memory and printed to the log.
export function createMailer(log = console) {
	const outbox = [];
	const transport = config.mail.host
		? nodemailer.createTransport({
				host: config.mail.host,
				port: config.mail.port,
				secure: config.mail.secure,
				auth: config.mail.user ? { user: config.mail.user, pass: config.mail.pass } : undefined,
			})
		: null;

	return {
		outbox,
		async send({ to, subject, html, text }) {
			if (!transport) {
				outbox.push({ to, subject, html, text });
				log.info({ to, subject, text }, 'email (not sent, SMTP is not configured)');
				return;
			}
			await transport.sendMail({ from: config.mail.from, to, subject, html, text });
		},
	};
}

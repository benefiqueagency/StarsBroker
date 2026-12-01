import config from './config.js';

const copy = {
	en: {
		verify: {
			subject: 'Confirm your email on Quberan',
			title: 'Confirm your email',
			body: 'One click and your account is ready. The link is valid for 24 hours.',
			button: 'Confirm email',
		},
		reset: {
			subject: 'Password reset on Quberan',
			title: 'Reset your password',
			body: 'Someone asked to reset the password for this account. If it was you, set a new one. The link is valid for 1 hour.',
			button: 'Set new password',
		},
		ignore: 'If you did not request this, just ignore the email.',
		footer: 'Quberan. Trading involves risk.',
	},
	ru: {
		verify: {
			subject: 'Подтвердите почту на Quberan',
			title: 'Подтвердите почту',
			body: 'Один клик, и аккаунт готов. Ссылка действует 24 часа.',
			button: 'Подтвердить почту',
		},
		reset: {
			subject: 'Сброс пароля на Quberan',
			title: 'Сброс пароля',
			body: 'Кто-то запросил сброс пароля для этого аккаунта. Если это вы, задайте новый. Ссылка действует 1 час.',
			button: 'Задать новый пароль',
		},
		ignore: 'Если вы этого не делали, просто проигнорируйте письмо.',
		footer: 'Quberan. Торговля связана с риском.',
	},
};

const escape = (s) =>
	String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function layout({ title, body, button, link, ignore, footer, username }) {
	return `<!doctype html><html><body style="margin:0;background:#1b1f2e;font-family:Arial,Helvetica,sans-serif;color:#e6e9f2">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#1b1f2e;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#262b3e;border-radius:12px;padding:32px">
<tr><td style="font-size:24px;font-weight:bold;letter-spacing:1px;color:#6ff0a6">QUBERAN</td></tr>
<tr><td style="padding-top:24px;font-size:20px;font-weight:bold;color:#ffffff">${escape(title)}</td></tr>
<tr><td style="padding-top:12px;font-size:15px;line-height:22px;color:#b8bed3">${username ? `${escape(username)},<br>` : ''}${escape(body)}</td></tr>
<tr><td style="padding-top:24px"><a href="${escape(link)}" style="display:inline-block;background:#6ff0a6;color:#1b1f2e;text-decoration:none;font-weight:bold;padding:12px 28px;border-radius:24px">${escape(button)}</a></td></tr>
<tr><td style="padding-top:24px;font-size:13px;line-height:19px;color:#7d849c">${escape(ignore)}<br><a href="${escape(link)}" style="color:#7d849c;word-break:break-all">${escape(link)}</a></td></tr>
</table>
<p style="font-size:12px;color:#5e6580">${escape(footer)}</p>
</td></tr></table></body></html>`;
}

export function buildEmail(kind, { lang, token, username }) {
	const t = copy[lang] || copy.en;
	const path = kind === 'verify' ? '/verify-email' : '/reset-password';
	const link = `${config.appUrl}${path}?token=${encodeURIComponent(token)}`;
	const c = t[kind];
	return {
		subject: c.subject,
		html: layout({ ...c, link, ignore: t.ignore, footer: t.footer, username }),
		text: `${c.title}\n\n${c.body}\n\n${link}\n\n${t.ignore}`,
		link,
	};
}

// Values can be overridden with VITE_* variables in a .env file (see .env.example).
export const API_KEYS = {
	GOOGLE_CAPTCHA_KEY:
		import.meta.env.VITE_GOOGLE_CAPTCHA_KEY ||
		'6LfBGcIZAAAAAEs-L9Bv0OM4Jt3xA7dFI2raJBcJ',
};

export const BASE_URL =
	import.meta.env.VITE_API_URL || 'http://51.15.16.134:4000';
export const FOUR_THOUSAND_ONE =
	import.meta.env.VITE_API_UPLOAD_URL || 'http://51.15.16.134:4001/graphql';

export const LANGUAGE_LIST = {
	en: 'English',
	ru: 'Русский',
	uk: 'Українська',
};

export const DEFAULT_LANGUAGE = 'ru';

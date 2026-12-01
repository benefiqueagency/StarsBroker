import React, { useCallback, useMemo, useState } from 'react';
import { IntlProvider } from 'react-intl';
import { DEFAULT_LANGUAGE, LANGUAGE_LIST } from '../constants';
import enMessages from '../languageProvider/locales/en_US.json';
import ruMessages from '../languageProvider/locales/ru_RU.json';

const MESSAGES = { en: enMessages, ru: ruMessages };
const STORAGE_KEY = 'lang';

const Context = React.createContext();

function initialLocale() {
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved && MESSAGES[saved]) return saved;
	} catch {
		// storage may be blocked; fall through to the default
	}
	return DEFAULT_LANGUAGE;
}

function IntlProviderWrapper({ children }) {
	const [locale, setLocaleState] = useState(initialLocale);

	const setLocale = useCallback((next) => {
		if (!MESSAGES[next]) return;
		setLocaleState(next);
		document.documentElement.lang = next;
		try {
			localStorage.setItem(STORAGE_KEY, next);
		} catch {
			// ignore
		}
	}, []);

	const value = useMemo(
		() => ({
			locale,
			setLocale,
			languages: LANGUAGE_LIST,
			switchToEnglish: () => setLocale('en'),
			switchToRussian: () => setLocale('ru'),
		}),
		[locale, setLocale],
	);

	return (
		<Context.Provider value={value}>
			<IntlProvider locale={locale} messages={MESSAGES[locale]} defaultLocale={DEFAULT_LANGUAGE}>
				{children}
			</IntlProvider>
		</Context.Provider>
	);
}

export { IntlProviderWrapper, Context as IntlContext };

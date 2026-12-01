import React from 'react';
import { IntlProvider, addLocaleData } from 'react-intl';
import { DEFAULT_LANGUAGE } from '../constants';
import en from 'react-intl/locale-data/en';
import ru from 'react-intl/locale-data/ru';
import enMessages from '../languageProvider/locales/en_US.json';
import ruMessages from '../languageProvider/locales/ru_RU.json';

addLocaleData([...en, ...ru]);

const Context = React.createContext();

class IntlProviderWrapper extends React.Component {
	constructor(...args) {
		super(...args);

		this.switchToEnglish = () =>
			this.setState({ locale: 'en', messages: enMessages });

		this.switchToRussian = () => {
			this.setState({ locale: 'ru', messages: ruMessages });
		};

		// pass everything in state to avoid creating object inside render method (like explained in the documentation)
		this.state = {
			locale: DEFAULT_LANGUAGE,
			messages: ruMessages,
			switchToEnglish: this.switchToEnglish,
			switchToRussian: this.switchToRussian,
		};
	}

	render() {
		const { children } = this.props;
		const { locale, messages } = this.state;

		return (
			<Context.Provider value={this.state}>
				<IntlProvider
					key={locale}
					locale={locale}
					messages={messages}
					defaultLocale={DEFAULT_LANGUAGE}
				>
					{children}
				</IntlProvider>
			</Context.Provider>
		);
	}
}

export { IntlProviderWrapper, Context as IntlContext };

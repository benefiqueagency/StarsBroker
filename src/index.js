import React from 'react';
import ReactDOM from 'react-dom';
import { BrowserRouter } from 'react-router-dom';
import { createBrowserHistory as createHistory } from 'history';
import Router from './routes';
import * as serviceWorker from './serviceWorker';
import { ApolloProvider } from 'react-apollo';
import { IntlProviderWrapper } from './config/intlContext';
import defaultClient from './apolloClients/defaultClient';

const history = createHistory();

const path = window.location.pathname;
if (path.includes('ref')) {
	const referral = path.split('/').slice(-1);
	const num = referral[0].replace(/^\D+/g, '');
	localStorage.setItem('ref', num);
	window.location.replace(window.location.origin);
}

ReactDOM.render(
	<BrowserRouter history={history}>
		<ApolloProvider client={defaultClient}>
			<IntlProviderWrapper>
				<Router />
			</IntlProviderWrapper>
		</ApolloProvider>
	</BrowserRouter>,
	document.getElementById('root')
);

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://bit.ly/CRA-PWA
serviceWorker.unregister();

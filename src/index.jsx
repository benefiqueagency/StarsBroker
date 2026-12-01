import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ApolloProvider } from '@apollo/client';
import Router from './routes';
import { IntlProviderWrapper } from './config/intlContext';
import defaultClient from './apolloClients/defaultClient';

const path = window.location.pathname;
if (path.includes('ref')) {
	const referral = path.split('/').slice(-1);
	const num = referral[0].replace(/^\D+/g, '');
	localStorage.setItem('ref', num);
	window.location.replace(window.location.origin);
}

createRoot(document.getElementById('root')).render(
	<BrowserRouter>
		<ApolloProvider client={defaultClient}>
			<IntlProviderWrapper>
				<Router />
			</IntlProviderWrapper>
		</ApolloProvider>
	</BrowserRouter>
);

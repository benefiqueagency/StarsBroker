import React from 'react';
import 'antd/dist/antd.less';
import './styles/global.scss';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import Router from './routes';
import { IntlProviderWrapper } from './config/intlContext';
import { AuthProvider } from './auth/AuthProvider';

// Referral links look like /ref123: remember the referrer and land on the home page.
const refMatch = /^\/ref(\d+)\/?$/.exec(window.location.pathname);
if (refMatch) {
	try {
		localStorage.setItem('ref', refMatch[1]);
	} catch {
		// ignore
	}
	window.history.replaceState(null, '', '/');
}

createRoot(document.getElementById('root')).render(
	<BrowserRouter>
		<IntlProviderWrapper>
			<AuthProvider>
				<Router />
			</AuthProvider>
		</IntlProviderWrapper>
	</BrowserRouter>,
);

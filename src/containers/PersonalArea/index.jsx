import React, { useEffect } from 'react';
import { PersonalAreaLayout } from '../../layouts';

import { Switch, Route } from 'react-router-dom';

import Profile from './Tabs/Profile';
import DealHistory from './Tabs/DealHistory';
import Support from './Tabs/Support';
import Finances from './Tabs/Finances';

import ChargeHistory from '../../components/PersonalArea/ChargeHistory';

import { useHistory } from 'react-router-dom';
import { useLazyQuery } from '@apollo/client';
import { gql } from '@apollo/client';

const CHECK_TOKEN = gql`
	query getTrades($token: String!) {
		checkToken(token: $token) {
			result
		}
	}
`;

const PersonalArea = ({ ...props }) => {
	const history = useHistory();

	useEffect(() => {
		checkToken();
	}, []);

	const [checkToken] = useLazyQuery(CHECK_TOKEN, {
		variables: {
			token: localStorage.getItem('token'),
		},
		onCompleted: ({ checkToken: { result } }) => {
			if (!result) {
				localStorage.removeItem('token');
				history.push('/');
			}
		},
		onError: () => {
			localStorage.removeItem('token');
			history.push('/');
		},
	});

	return (
		<PersonalAreaLayout
			outsideContent={
				<Switch>
					<Route path='/personal/finances/' component={ChargeHistory} />
				</Switch>
			}
		>
			<Switch>
				<Route path='/personal' component={Profile} exact />
				<Route path='/personal/deals-history' component={DealHistory} exact />
				<Route path='/personal/support' component={Support} exact />
				<Route path='/personal/finances/' component={Finances} />
			</Switch>
		</PersonalAreaLayout>
	);
};

export default PersonalArea;

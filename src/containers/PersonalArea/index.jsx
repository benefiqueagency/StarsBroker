import React from 'react';
import { PersonalAreaLayout } from '../../layouts';

import { Switch, Route } from 'react-router-dom';

import Profile from './Tabs/Profile';
import DealHistory from './Tabs/DealHistory';
import Support from './Tabs/Support';
import Finances from './Tabs/Finances';

import ChargeHistory from '../../components/PersonalArea/ChargeHistory';


const PersonalArea = () => {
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

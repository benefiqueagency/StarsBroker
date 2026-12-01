import { Redirect, Route, Switch } from 'react-router-dom';
import CabinetLayout from './Layout';
import Profile from './Profile';
import Deals from './Deals';
import Finances from './Finances';
import Support from './Support';

export default function Cabinet() {
	return (
		<CabinetLayout>
			<Switch>
				<Route path='/personal' exact component={Profile} />
				<Route path='/personal/deals-history' component={Deals} />
				<Route path='/personal/finances' component={Finances} />
				<Route path='/personal/support' component={Support} />
				<Redirect to='/personal' />
			</Switch>
		</CabinetLayout>
	);
}

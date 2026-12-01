import React from 'react';
import { Redirect, Route, Switch, useLocation } from 'react-router-dom';
import NotFound from '../components/NotFound';
import PrivateRoute from '../components/PrivateRoute';
import Modals from '../components/Modals';
import AuthModal, { AUTH_PATHS } from '../components/AuthModal';
import Faq from '../pages/Faq';
import Bonus from '../pages/Bonus';
import Home from '../pages/Home';
import Legal from '../pages/Legal';
import TradePage from '../pages/Trade';
import Cabinet from '../pages/Cabinet';
import Leaders from '../pages/Leaders';
import Admin from '../pages/Admin';

const Routes = () => {
	const location = useLocation();
	// Auth screens open over the page the user came from; opened by a direct link they sit over the home page.
	const background = location.state?.background;

	return (
		<>
			<Switch location={background || location}>
				<Route path='/' exact component={Home} />
				<Route path={AUTH_PATHS} exact component={Home} />
				<PrivateRoute path='/trade' component={TradePage} />
				<PrivateRoute path='/personal' component={Cabinet} />
				<PrivateRoute path='/admin' component={Admin} />
				<Route path='/leaders' component={Leaders} />
				<Route path='/faq' component={Faq} />
				<Route path='/bonuses' component={Bonus} />
				<Redirect exact from='/legal' to='/legal/terms' />
				<Route path='/legal/:doc' component={Legal} />
				<Route path='/modals' component={Modals} />
				<Route path='*' component={NotFound} />
			</Switch>
			<AuthModal />
		</>
	);
};

export default Routes;

import React from 'react';
import App from '../app/App';
import NotFound from '../components/NotFound';
import PrivateRoute from '../components/PrivateRoute';
import { Route, Switch } from 'react-router';
import { PersonalAreaContainer } from '../containers';
import Modals from '../components/Modals';
import FileUpload from '../components/FileUpload';
import Faq from '../pages/Faq';
import Bonus from '../pages/Bonus';
import Home from '../pages/Home';
import Test from '../components/Test';

const Routes = () => {
	return (
		<Switch>
			<Route path='/' exact={true} component={Home} />
			<PrivateRoute path='/personal' component={PersonalAreaContainer} />
			<Route path='/modals' component={Modals} />
			<Route path='/upload' component={FileUpload} />
			<Route path='/faq' component={Faq} />
			<Route path='/bonuses' component={Bonus} />
			<Route path='/changepass' component={Test} />
			<Route path='*' component={NotFound} />
		</Switch>
	);
};

export default Routes;

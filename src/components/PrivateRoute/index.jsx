import React, { useEffect, useState } from 'react';
import { Route, Redirect } from 'react-router-dom';

const isLoggedIn = () => {
	const token = localStorage.getItem('token');

	return !!token;
};

const PrivateRoute = ({ component: Component, path, ...rest }) => {
	return (
		<Route
			{...rest}
			path={path}
			render={(props) =>
				isLoggedIn() ? <Component {...props} /> : <Redirect path='/' />
			}
		/>
	);
};

export default PrivateRoute;

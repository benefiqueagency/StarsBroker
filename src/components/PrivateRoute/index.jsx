import React from 'react';
import { Spin } from 'antd';
import { Redirect, Route } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider';

const PrivateRoute = ({ component: Component, ...rest }) => {
	const { user, loading } = useAuth();
	return (
		<Route
			{...rest}
			render={(props) => {
				if (loading) {
					return (
						<div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#232a3b' }}>
							<Spin size='large' />
						</div>
					);
				}
				if (!user) {
					const next = props.location.pathname + props.location.search;
					return <Redirect to={`/login?next=${encodeURIComponent(next)}`} />;
				}
				return <Component {...props} />;
			}}
		/>
	);
};

export default PrivateRoute;

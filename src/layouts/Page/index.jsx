import React, { useEffect, useState } from 'react';
import { Layout, Breadcrumb } from 'antd';
import { useHistory } from 'react-router-dom';
import TopBar from '../Header';
import FooterBar from '../Footer';

import styles from './index.module.scss';
import { BRAND } from '../../constants';

const { Content } = Layout;

const Page = ({ ...props }) => {
	const history = useHistory();
	const [crumbItems, setCrumbItems] = useState([]);

	const setCrumbs = () => {
		const {
			location: { pathname },
		} = history;

		const parts = pathname
			.split('/')
			.filter((val) => (val ? val : false))
			.map((val) => val.toUpperCase());

		setCrumbItems(parts);
	};

	useEffect(() => {
		setCrumbs();
		history.listen(() => {
			setCrumbs();
		});
	}, []);

	return (
		<Layout className={styles.MainLayout}>
			<TopBar />
			<Content>
				<Breadcrumb className={styles.Breadcrumb}>
					<Breadcrumb.Item
						onClick={() => history.push('/')}
						style={{ cursor: 'pointer' }}
					>
						{BRAND}
					</Breadcrumb.Item>
					{crumbItems.map((crumbItem, index) => (
						<Breadcrumb.Item
							style={{ cursor: 'pointer' }}
							onClick={() => {
								const path = `/${crumbItems
									.map((item) => item.toLowerCase())
									.filter((_, iIndex) => iIndex <= index)
									.join('/')}`;
								history.push(path);
							}}
						>
							{crumbItem}
						</Breadcrumb.Item>
					))}
				</Breadcrumb>
				<Layout className={styles.SecondLayout}>
					<Content>{props.children}</Content>
				</Layout>
			</Content>
			<FooterBar />
		</Layout>
	);
};

export default Page;

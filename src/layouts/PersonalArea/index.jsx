import React, { useEffect, useState } from 'react';
import { Spin, Layout, Menu, Breadcrumb } from 'antd';

import TopBar from '../Header';
import FooterBar from '../Footer';

import styles from './index.module.scss';
import { useHistory } from 'react-router-dom';
import { gql } from '@apollo/client';
import { useLazyQuery } from '@apollo/client';
import {
	CopyIcon,
	ExitIcon,
	HistoryIcon,
	ProfileIcon,
	SupportIcon,
	FinanceIcon,
} from '../../assets/icons';
import Avatar from '../../assets/img/avatar.png';
import Vip from '../../assets/img/vip.png';
import Seperator from '../../assets/img/separator.png';
import { CopyToClipboard } from 'react-copy-to-clipboard';

const { Content, Sider } = Layout;

const GET_USER_DETAILS = gql`
	query getUserInfoByIdAndHash($id: Int!, $hash: String!) {
		getUserInfoByIdAndHash(id: $id, hash: $hash) {
			id
			email
			username
			lang
		}
	}
`;

const PersonalArea = ({ ...props }) => {
	const [value, setValue] = useState('');
	const [copied, setCopySuccess] = useState(false);
	const [crumbItems, setCrumbItems] = useState([]);
	const history = useHistory();
	const [personalCardStyles, setPersonalCardStyles] = useState({
		borderLeft: '3px solid #3C4561',
		borderTop: '3px solid #3C4561',
		borderBottom: '3px solid #3C4561',
		borderTopLeftRadius: '5px',
		borderBottomLeftRadius: '5px',
		background: '#2E354B',
		height: 581,
	});
	const id =
		history.location.state && history.location.state.id
			? history.location.state.id
			: '';
	const hash =
		history.location.state && history.location.state.hash
			? history.location.state.hash
			: '';
	const [userDetail, setUserDetail] = useState({
		id:
			history.location.state && history.location.state.id
				? history.location.state.id
				: '',
		email:
			history.location.state && history.location.state.email
				? history.location.state.email
				: '',
		username:
			history.location.state && history.location.state.username
				? history.location.state.username
				: '',
		lang:
			history.location.state && history.location.state.lang
				? history.location.state.lang
				: '',
	});
	const [isLoading, setIsLoading] = useState(false);
	const [userDetails, { loading }] = useLazyQuery(GET_USER_DETAILS, {
		variables: { id: id, hash: hash },
		onCompleted: (data) => {
			setUserDetail(data.getUserInfoByIdAndHash[0]);
			setIsLoading(true);
		},
	});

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

	const personalCardStyleCorrection = () => {
		const {
			location: { pathname },
		} = history;
		if (pathname === '/personal') {
			setPersonalCardStyles({
				borderLeft: '3px solid #3C4561',
				borderTop: '3px solid #3C4561',
				borderBottom: '3px solid #3C4561',
				borderTopLeftRadius: '5px',
				borderBottomLeftRadius: '5px',
				background: '#2E354B',
				height: 581,
			});
		} else {
			setPersonalCardStyles({
				border: '3px solid #3C4561',
				borderRadius: '5px',
				background: '#2E354B',
				height: 581,
			});
		}
	};

	useEffect(() => {
		if (id !== '' && hash !== '') {
			userDetails();
		}
	}, []);

	useEffect(() => {
		personalCardStyleCorrection();
		history.listen(() => personalCardStyleCorrection());
	}, []);
	const logOut = () => {
		localStorage.removeItem('token');
		history.push('/');
	};
	return (
		<Spin spinning={loading}>
			<Layout className={styles.MainLayout}>
				<TopBar userDetail={userDetail} />
				<Content style={{ padding: '0 235px' }}>
					<Breadcrumb className={styles.Breadcrumb}>
						<Breadcrumb.Item
							onClick={() => history.push('/')}
							style={{ cursor: 'pointer' }}
						>
							STARS Broker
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
						<Sider width={288} className={styles.Sider}>
							<div style={personalCardStyles}>
								<div className={styles.SiderTop}>
									<span style={{ marginTop: -5 }}>
										<img src={Vip} alt='vip' />
									</span>
									<span className={styles.Avatar}>
										<img src={Avatar} alt='avatar' />
									</span>
									<span
										style={{
											marginTop: 12,
											color: '#91ACD4',
											display: 'flex',
											alignItems: 'center',
										}}
									>
										<span>ID {userDetail && userDetail.id}</span>
										<CopyToClipboard
											text={userDetail && userDetail.id}
											onCopy={() => setCopySuccess(true)}
										>
											<span className={styles.CopyToClipBoard}>
												<CopyIcon />
											</span>
										</CopyToClipboard>
									</span>
									<span style={{ fontFamily: 'GilroyBold' }} y>
										{userDetail && userDetail.username}
									</span>
									<span>{userDetail && userDetail.email}</span>
								</div>
								<div style={{ marginTop: 10 }}>
									<img src={Seperator} alt='seperator' />
								</div>
								<Menu
									mode='inline'
									defaultSelectedKeys={[history.location.pathname]}
									defaultOpenKeys={['sub1']}
									className={styles.SiderMenu}
								>
									<div
										style={{
											color: '#83F6B1',
											display: 'flex',
											flexDirection: 'column',
											marginTop: 27,
											alignItems: 'center',
										}}
									>
										<span style={{ fontSize: 28, height: 28 }}>72.22%</span>
										<span style={{ fontSize: 14 }}>Успешных сделок</span>
									</div>
									<Menu.Item
										key='/personal'
										style={{ marginTop: 37 }}
										onClick={() => history.push('/personal')}
									>
										<ProfileIcon />{' '}
										<span style={{ marginLeft: 8 }}>Профайл</span>
										<div className={styles.MenuCount}>02</div>
									</Menu.Item>
									<Menu.Item
										key='/personal/deals-history'
										onClick={() => history.push('/personal/deals-history')}
									>
										<HistoryIcon />{' '}
										<span style={{ marginLeft: 8 }}>История сделок</span>
									</Menu.Item>
									<Menu.Item
										key='/personal/finances/*'
										onClick={() => history.push('/personal/finances/charge')}
									>
										<FinanceIcon />{' '}
										<span style={{ marginLeft: 8 }}>Финансы</span>
										<div className={styles.MenuCount}>02</div>
									</Menu.Item>
									<Menu.Item
										key='/personal/support'
										onClick={() => history.push('/personal/support')}
									>
										<SupportIcon />{' '}
										<span style={{ marginLeft: 8 }}>Служба поддержки</span>
									</Menu.Item>
									<div style={{ marginTop: -10 }}>
										<img src={Seperator} alt='seperator' />
									</div>
									<Menu.Item
										key='5'
										style={{ marginTop: 8 }}
										onClick={() => logOut()}
									>
										<ExitIcon /> <span style={{ marginLeft: 8 }}>Выход</span>
									</Menu.Item>
								</Menu>
							</div>
						</Sider>
						<Content>{props.children}</Content>
					</Layout>
					{props.outsideContent && props.outsideContent}
				</Content>
				<FooterBar />
			</Layout>
		</Spin>
	);
};

export default PersonalArea;

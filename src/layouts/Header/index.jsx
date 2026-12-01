import React, { useState, useContext } from 'react';
import { Button, Layout, Menu } from 'antd';
import {
	CircularProgressbarWithChildren,
	buildStyles,
} from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import styles from './index.module.scss';
import Logo from '../../components/Logo';
import User from '../../assets/img/user.png';
import { CaretDownOutlined } from '@ant-design/icons';
import { useHistory, useLocation } from 'react-router-dom';
import {
	CloseIcon,
	CopyIcon,
	ExitIcon,
	FinanceIcon,
	HistoryIcon,
	ProfileIcon,
	SupportIcon,
	VerticalIcon,
} from '../../assets/icons';
import Vip from '../../assets/img/vip.png';
import Avatar from '../../assets/img/avatar.png';
import Seperator from '../../assets/img/separator.png';
import FlagEN from '../../assets/flags/en';
import FlagROM from '../../assets/flags/rom';
import IntlMessages from '../../utils/intlMessages';
import { IntlContext } from '../../config/intlContext';
import { useAuth } from '../../auth/AuthProvider';
import { authApi } from '../../api/client';
import { CopyToClipboard } from 'react-copy-to-clipboard';

const { Header } = Layout;

const TopBar = () => {
	const { locale, setLocale } = useContext(IntlContext);
	const { user: userDetail, logout } = useAuth();
	const [toggleMenu, setToggleMenu] = useState(false);
	const [langPopover, setLangPopover] = useState(false);
	const [, setCopySuccess] = useState(false);
	const history = useHistory();
	const location = useLocation();
	const isSigned = Boolean(userDetail);

	const percentage = 66;

	const openLogin = () => history.push({ pathname: '/login', state: { background: location } });

	const logOut = async () => {
		setToggleMenu(false);
		await logout();
		history.push('/');
	};

	const switchLang = (lang) => {
		setLangPopover(false);
		setLocale(lang);
		if (isSigned) authApi.updateMe({ lang }).catch(() => {});
	};

	return (
		<Header className={styles.Header}>
			<div
				style={{
					display: 'flex',
					height: '100%',
					alignItems: 'center',
				}}
			>
				<div className={styles.Logo} onClick={() => history.push('/')}>
					<Logo />
				</div>
				<Menu mode='horizontal' className={styles.Menu} disabledOverflow selectable={false}>
					<Menu.Item
						key='1'
						className={styles.MenuItem}
						onClick={() => history.push('/')}
					>
						<IntlMessages id='nav.home' />
					</Menu.Item>
					<Menu.Item
						key='2'
						className={styles.MenuItem}
						onClick={() => history.push('/faq')}
					>
						<IntlMessages id='nav.faq' />
					</Menu.Item>
					<Menu.Item key='4' className={styles.MenuItem} onClick={() => history.push('/leaders')}>
						<IntlMessages id='nav.leaders' />
					</Menu.Item>
					<Menu.Item
						key='3'
						className={styles.MenuItemGreen}
						onClick={() => history.push('/bonuses')}
					>
						<IntlMessages id='nav.bonuses' />
					</Menu.Item>
				</Menu>
			</div>
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					position: 'relative',
				}}
			>
				<Button type='primary' className={styles.TradeButton} onClick={() => (isSigned ? history.push('/trade') : openLogin())}>
					<IntlMessages id='nav.trade' />
				</Button>
				{isSigned ? (
					<>
						<div
							className={styles.User}
							onClick={() => setToggleMenu(!toggleMenu)}
						>
							<CircularProgressbarWithChildren
								value={percentage}
								strokeWidth={4}
								styles={buildStyles({
									pathColor: '#83F6B1',
									trailColor: '#3C4561',
								})}
								className={styles.NotAuthUser}
							>
								<img src={userDetail?.avatarUrl || Avatar} alt='user' style={{ objectFit: 'cover' }} />
							</CircularProgressbarWithChildren>
						</div>
						<CaretDownOutlined
							className={styles.Arrow}
							style={toggleMenu ? { transform: 'rotate(180deg)' } : {}}
						/>
					</>
				) : (
					<>
						<div className={styles.NotAuth} onClick={openLogin}>
							<CircularProgressbarWithChildren
								value={0}
								strokeWidth={4}
								styles={buildStyles({
									pathColor: '#83F6B1',
									trailColor: '#3C4561',
								})}
								className={styles.User}
							>
								<img src={User} alt='user' />
							</CircularProgressbarWithChildren>
						</div>
					</>
				)}
				<div
					className={styles.Lang}
					onClick={() => {
						setLangPopover(!langPopover);
					}}
				>
					<span style={{ marginRight: 4, textTransform: 'uppercase' }}>{locale}</span>
					<CaretDownOutlined
						style={langPopover ? { transform: 'rotate(180deg)' } : {}}
					/>
				</div>
				{langPopover && (
					<div className={styles.LangPopover}>
						<span className={styles.LangItem} onClick={() => switchLang('en')}>
							<FlagEN />
							<span
								className={styles.LangItem}
								style={{
									paddingLeft: 9,
									fontSize: 16,
									fontFamily: 'MontserratBold',
								}}
							>
								ENG
							</span>
						</span>
						<span onClick={() => switchLang('ru')} className={styles.LangItem}>
							<FlagROM />
							<span
								style={{
									paddingLeft: 9,
									fontSize: 16,
									fontFamily: 'MontserratBold',
								}}
							>
								RU
							</span>
						</span>
					</div>
				)}
				<div
					className={styles.VerticalMenu}
					onClick={() => setToggleMenu(!toggleMenu)}
				>
					{toggleMenu ? <CloseIcon /> : <VerticalIcon />}
				</div>
			</div>
			{toggleMenu && (
				<>
					{isSigned && (
					<div className={styles.Popover}>
						<div className={styles.First}>
							<div className={styles.FirstSiderTop}>
								<span>
									<img src={Vip} alt='vip' />
								</span>
								<span className={styles.FirstAvatar}>
									<img src={userDetail?.avatarUrl || Avatar} alt='avatar' style={{ objectFit: 'cover' }} />
								</span>
								<span
									style={{
										color: '#91ACD4',
										display: 'flex',
										alignItems: 'center',
										paddingTop: 15,
									}}
								>
									<span>ID {userDetail && userDetail.id}</span>
									<CopyToClipboard
										text={String(userDetail ? userDetail.id : '')}
										onCopy={() => setCopySuccess(true)}
									>
										<span className={styles.CopyToClipBoard}>
											<CopyIcon />
										</span>
									</CopyToClipboard>
								</span>
								<span
									style={{
										fontFamily: 'GilroyBold',
										paddingTop: 2,
										fontSize: 16,
									}}
								>
									{userDetail && userDetail.username}
								</span>
								<span style={{ paddingTop: 3 }}>
									{userDetail && userDetail.email}
								</span>
								<div style={{ marginTop: 23 }}>
									<img src={Seperator} alt='seperator' />
								</div>
								<div
									style={{
										color: '#83F6B1',
										display: 'flex',
										flexDirection: 'column',
										alignItems: 'center',
										lineHeight: 'initial',
										paddingTop: 10,
									}}
								>
									<span style={{ fontSize: 28, height: 28 }}>72.22%</span>
									<span style={{ fontSize: 14, paddingTop: 8 }}>
										<IntlMessages id='menu.successRate' />
									</span>
								</div>
							</div>
						</div>
						<div className={styles.Second}>
							<Menu
								mode='inline'
								defaultSelectedKeys={['1']}
								defaultOpenKeys={['sub1']}
								style={{ background: '#2e354b' }}
								className={styles.SecondSiderMenu}
							>
								{userDetail?.role === 'admin' && (
									<Menu.Item key='0' onClick={() => history.push('/admin')}>
										<SupportIcon /> <span style={{ marginLeft: 8 }}><IntlMessages id='menu.admin' /></span>
									</Menu.Item>
								)}
								<Menu.Item key='1' onClick={() => history.push('/personal/')}>
									<ProfileIcon /> <span style={{ marginLeft: 8 }}><IntlMessages id='menu.profile' /></span>
								</Menu.Item>
								<Menu.Item
									key='2'
									onClick={() => history.push('/personal/deals-history/')}
								>
									<HistoryIcon />{' '}
									<span style={{ marginLeft: 8 }}><IntlMessages id='menu.history' /></span>
								</Menu.Item>
								<Menu.Item
									key='3'
									onClick={() => history.push('/personal/finances/charge')}
								>
									<FinanceIcon /> <span style={{ marginLeft: 8 }}><IntlMessages id='menu.finances' /></span>
								</Menu.Item>
								<Menu.Item
									key='4'
									onClick={() => history.push('/personal/support/')}
								>
									<SupportIcon />{' '}
									<span style={{ marginLeft: 8 }}><IntlMessages id='menu.support' /></span>
								</Menu.Item>
								<div style={{ marginTop: -22 }}>
									<img src={Seperator} alt='seperator' />
								</div>
								<Menu.Item
									key='5'
									style={{ marginTop: -16 }}
									onClick={() => logOut()}
								>
									<ExitIcon /> <span style={{ marginLeft: 8 }}><IntlMessages id='menu.logout' /></span>
								</Menu.Item>
							</Menu>
						</div>
					</div>
					)}

					<div className={styles.MobilePopover}>
						<span
							className={styles.FirstAvatar}
							style={{
								lineHeight: 'initial',
								// marginTop: 36,
							}}
						>
							<img src={userDetail?.avatarUrl || Avatar} alt='avatar' style={{ objectFit: 'cover' }} />
						</span>
						<span
							style={{
								color: '#91ACD4',
								display: 'flex',
								alignItems: 'center',
								lineHeight: 'initial',
								paddingTop: 16,
							}}
						>
							<span>ID {userDetail && userDetail.id}</span>
							<CopyToClipboard
								text={String(userDetail ? userDetail.id : '')}
								onCopy={() => setCopySuccess(true)}
							>
								<span className={styles.CopyToClipBoard}>
									<CopyIcon />
								</span>
							</CopyToClipboard>
						</span>
						<span
							style={{
								fontFamily: 'GilroyBold',
								fontSize: 16,
								lineHeight: 'initial',
								paddingTop: 10,
							}}
						>
							{userDetail ? userDetail.username : <IntlMessages id='app.guest' />}
						</span>
						<div style={{ marginTop: 14, lineHeight: 'initial' }}>
							<img src={Seperator} alt='seperator' />
						</div>
						<Menu mode='vertical' className={styles.MobileMenu}>
							<Menu.Item key='1' onClick={() => history.push('/')}>
								<IntlMessages id='nav.home' />
							</Menu.Item>
							<Menu.Item key='2' onClick={() => history.push('/faq')}>
								<IntlMessages id='nav.faq' />
							</Menu.Item>
							<Menu.Item key='4' onClick={() => history.push('/leaders')}>
								<IntlMessages id='nav.leaders' />
							</Menu.Item>
							<Menu.Item key='3' onClick={() => history.push('/bonuses')}>
								<IntlMessages id='nav.bonuses' />
							</Menu.Item>
						</Menu>
						{!isSigned && (
							<Button className={styles.MobileTradeButton} onClick={openLogin}>
								<IntlMessages id='app.login' />
							</Button>
						)}
						<Button type='primary' className={styles.MobileTradeButton} onClick={() => (isSigned ? history.push('/trade') : openLogin())}>
							<IntlMessages id='nav.trade' />
						</Button>
					</div>
				</>
			)}
		</Header>
	);
};

export default TopBar;

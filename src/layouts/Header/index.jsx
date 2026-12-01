import React, { useState, useEffect, useContext } from 'react';
import { Button, Layout, Menu, Modal } from 'antd';
import {
	CircularProgressbarWithChildren,
	buildStyles,
} from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import styles from './index.module.scss';
import Logo from '../../assets/img/logo.png';
import User from '../../assets/img/user.png';
import { CaretDownOutlined } from '@ant-design/icons';
import { useHistory } from 'react-router-dom';
import {
	CloseIcon,
	CopyIcon,
	ExitIcon,
	FinanceIcon,
	HistoryIcon,
	LoginIcon,
	ProfileIcon,
	RegistrationIcon,
	SupportIcon,
	VerticalIcon,
} from '../../assets/icons';
import Vip from '../../assets/img/vip.png';
import Avatar from '../../assets/img/avatar.png';
import Seperator from '../../assets/img/separator.png';
import FlagEN from '../../assets/flags/en';
import FlagIT from '../../assets/flags/it';
import FlagROM from '../../assets/flags/rom';
import IntlMessages from '../../utils/intlMessages';
import Login from '../../components/Login';
import Registration from '../../components/Registration';
import { gql } from '@apollo/client';
import { useMutation } from '@apollo/client';
import { IntlContext } from '../../config/intlContext';
import { CopyToClipboard } from 'react-copy-to-clipboard';

export const UPDATE_LANG = gql`
	mutation($token: String!, $lang: String) {
		updateUserLang(token: $token, lang: $lang) {
			id
			email
			username
			lang
		}
	}
`;

const { Header } = Layout;

const TopBar = ({ userDetail, ...props }) => {
	const { switchToEnglish, switchToRussian } = useContext(IntlContext);
	const [updateLang] = useMutation(UPDATE_LANG);
	const [component, setComponent] = useState('Login');
	const [showModal, setShowModal] = useState(false);
	const [toggleMenu, setToggleMenu] = useState(false);
	const [langPopover, setLangPopover] = useState(false);
	const [isSigned, setIsSigned] = useState(false);
	const [copied, setCopySuccess] = useState(false);
	const history = useHistory();

	const percentage = 66;

	useEffect(() => {
		if (localStorage.getItem('token') !== null) {
			setIsSigned(true);
		}
	}, []);

	const logOut = () => {
		localStorage.removeItem('token');
		history.push('/');
	};
	const switchLang = (value) => {
		const lang = value;
		const token = localStorage.getItem('token');
		if (token !== null) {
			updateLang({ variables: { token, lang } })
				.then((res) => {
					console.log('res', res.data.updateUserLang);
					history.push({
						pathname: '/personal',
						state: {
							id: res.data.updateUserLang.id,
							email: res.data.updateUserLang.email,
							username: res.data.updateUserLang.username,
							lang: res.data.updateUserLang.lang,
						},
					});
				})
				.catch((err) => {
					console.log('err', err);
				});
		}

		if (lang === 'EN') {
			return switchToEnglish();
		}
		return switchToRussian();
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
				<div className={styles.Logo}>
					<img src={Logo} alt='logo' />
				</div>
				<Menu mode='horizontal' className={styles.Menu}>
					<Menu.Item
						key='1'
						className={styles.MenuItem}
						onClick={() => history.push('/')}
					>
						Главная
					</Menu.Item>
					<Menu.Item
						key='2'
						className={styles.MenuItem}
						onClick={() => history.push('/faq')}
					>
						F.A.Q
					</Menu.Item>
					<Menu.Item
						key='3'
						className={styles.MenuItemGreen}
						onClick={() => history.push('/bonuses')}
					>
						Бонусы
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
				<Button type='primary' className={styles.TradeButton}>
					Торговать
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
								<img src={Avatar} alt='user' />
								<div className={styles.Count}>02</div>
							</CircularProgressbarWithChildren>
						</div>
						<CaretDownOutlined
							className={styles.Arrow}
							style={toggleMenu ? { transform: 'rotate(180deg)' } : {}}
						/>
					</>
				) : (
					<>
						<div className={styles.NotAuth} onClick={() => setShowModal(true)}>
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
					<span style={{ marginRight: 4 }}>
						{useContext(IntlContext).locale}
					</span>
					<CaretDownOutlined
						style={langPopover ? { transform: 'rotate(180deg)' } : {}}
					/>
				</div>
				{langPopover && (
					<div className={styles.LangPopover}>
						<span className={styles.LangItem} onClick={() => switchLang('EN')}>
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
						<span className={styles.LangItem}>
							<FlagIT />
							<span
								style={{
									paddingLeft: 9,
									fontSize: 16,
									fontFamily: 'MontserratBold',
								}}
							>
								IT
							</span>
						</span>
						<span onClick={() => switchLang('RU')} className={styles.LangItem}>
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
					<div className={styles.Popover}>
						<div className={styles.First}>
							<div className={styles.FirstSiderTop}>
								<span>
									<img src={Vip} alt='vip' />
								</span>
								<span className={styles.FirstAvatar}>
									<img src={Avatar} alt='avatar' />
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
										text={userDetail && userDetail.id}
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
										Успешных сделок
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
								<Menu.Item key='1' onClick={() => history.push('/personal/')}>
									<ProfileIcon /> <span style={{ marginLeft: 8 }}>Профайл</span>
								</Menu.Item>
								<Menu.Item
									key='2'
									onClick={() => history.push('/personal/deals-history/')}
								>
									<HistoryIcon />{' '}
									<span style={{ marginLeft: 8 }}>История сделок</span>
								</Menu.Item>
								<Menu.Item
									key='3'
									onClick={() => history.push('/personal/finances/charge')}
								>
									<FinanceIcon /> <span style={{ marginLeft: 8 }}>Финансы</span>
									<div className={styles.MenuCount}>02</div>
								</Menu.Item>
								<Menu.Item
									key='4'
									onClick={() => history.push('/personal/support/')}
								>
									<SupportIcon />{' '}
									<span style={{ marginLeft: 8 }}>Служба поддержки</span>
								</Menu.Item>
								<div style={{ marginTop: -22 }}>
									<img src={Seperator} alt='seperator' />
								</div>
								<Menu.Item
									key='5'
									style={{ marginTop: -16 }}
									onClick={() => logOut()}
								>
									<ExitIcon /> <span style={{ marginLeft: 8 }}>Выход</span>
								</Menu.Item>
							</Menu>
						</div>
					</div>

					<div className={styles.MobilePopover}>
						<span
							className={styles.FirstAvatar}
							style={{
								lineHeight: 'initial',
								// marginTop: 36,
							}}
						>
							<img src={Avatar} alt='avatar' />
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
							<span>ID 2281488</span>
							<CopyToClipboard
								text='ID 2281488'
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
							Xoxolpro
						</span>
						<div style={{ marginTop: 14, lineHeight: 'initial' }}>
							<img src={Seperator} alt='seperator' />
						</div>
						<Menu mode='vertical' className={styles.MobileMenu}>
							<Menu.Item key='1' onClick={() => history.push('/')}>
								Главная
							</Menu.Item>
							<Menu.Item key='2' onClick={() => history.push('/faq')}>
								F.A.Q
							</Menu.Item>
							<Menu.Item key='3' onClick={() => history.push('/bonuses')}>
								Бонусы
							</Menu.Item>
						</Menu>
						<Button type='primary' className={styles.MobileTradeButton}>
							Торговать
						</Button>
					</div>
				</>
			)}
			{showModal && (
				<Modal
					width={420}
					visible={setShowModal}
					footer={null}
					className={styles.Modal}
					onCancel={() => setShowModal(false)}
					bodyStyle={{
						borderRadius: 5,
						paddingBottom: 0,
					}}
				>
					<div
						style={{ display: 'flex', justifyContent: 'center', marginTop: 29 }}
					>
						<Button
							type={'primary'}
							icon={<LoginIcon style={{ marginRight: 5 }} />}
							onClick={() => setComponent('Login')}
							className={`${styles.ModalButtonLogin} ${
								component === 'Login' ? styles.Active : ''
							}`}
						>
							<IntlMessages id='app.login' />
						</Button>
						<Button
							type={'primary'}
							icon={<RegistrationIcon style={{ marginRight: 5 }} />}
							onClick={() => setComponent('Registration')}
							className={`${styles.ModalButtonRegister} ${
								component === 'Registration' ? styles.Active : ''
							}`}
						>
							<IntlMessages id='app.registration' />
						</Button>
					</div>
					{component === 'Login' ? <Login /> : <Registration />}
				</Modal>
			)}
		</Header>
	);
};

export default TopBar;

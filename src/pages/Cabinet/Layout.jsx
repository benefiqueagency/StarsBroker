import { useEffect, useState } from 'react';
import { NavLink, useHistory } from 'react-router-dom';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import { CheckOutlined } from '@ant-design/icons';
import TopBar from '../../layouts/Header';
import FooterBar from '../../layouts/Footer';
import { useAuth } from '../../auth/AuthProvider';
import { cabinetApi } from '../../api/client';
import { CopyIcon, ExitIcon, FinanceIcon, HistoryIcon, ProfileIcon, SupportIcon } from '../../assets/icons';
import { Avatar, StatusBadge, T } from './ui';
import styles from './Cabinet.module.scss';

const NAV = [
	['/personal', ProfileIcon, 'menu.profile', true],
	['/personal/deals-history', HistoryIcon, 'menu.history'],
	['/personal/finances', FinanceIcon, 'menu.finances'],
	['/personal/support', SupportIcon, 'menu.support'],
];

function Side() {
	const { user, logout } = useAuth();
	const history = useHistory();
	const [copied, setCopied] = useState(false);
	const [stats, setStats] = useState(null);
	useEffect(() => {
		cabinetApi.stats('real').then(setStats).catch(() => {});
	}, []);
	const real = user?.accounts?.find((a) => a.type === 'real')?.balance ?? 0;
	return (
		<aside className={styles.Side}>
			<div className={styles.SideUser}>
				<Avatar src={user?.avatarUrl} />
				<div className={styles.SideUserText}>
					<b>{user?.username}</b>
					<StatusBadge status={user?.status} />
					<span className={styles.SideId}>
						ID {user?.id}
						<CopyToClipboard text={String(user?.id ?? '')} onCopy={() => setCopied(true)}>
							<button type='button' aria-label='Copy ID'>
								{copied ? <CheckOutlined /> : <CopyIcon />}
							</button>
						</CopyToClipboard>
					</span>
				</div>
			</div>
			<div className={styles.SideStats}>
				<div>
					<b>${Number(real).toLocaleString('en-US', { maximumFractionDigits: 2 })}</b>
					<span>{T('cabinet.realBalance')}</span>
				</div>
				<div>
					<b>{stats?.finished ? `${Math.round(stats.winRate * 100)}%` : '—'}</b>
					<span>{T('menu.successRate')}</span>
				</div>
			</div>
			<nav className={styles.SideNav}>
				{NAV.map(([to, Icon, label, exact]) => (
					<NavLink key={to} to={to} exact={exact} activeClassName={styles.SideActive}>
						<Icon />
						<span>{T(label)}</span>
					</NavLink>
				))}
				<button
					type='button'
					onClick={async () => {
						await logout();
						history.push('/');
					}}
				>
					<ExitIcon />
					<span>{T('menu.logout')}</span>
				</button>
			</nav>
		</aside>
	);
}

export default function CabinetLayout({ children, side = true }) {
	return (
		<div className={styles.Page}>
			<TopBar />
			<div className={`${styles.Container} ${side ? '' : styles.Wide}`}>
				{side && <Side />}
				<main className={styles.Main}>{children}</main>
			</div>
			<FooterBar />
		</div>
	);
}

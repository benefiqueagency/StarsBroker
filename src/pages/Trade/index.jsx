import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link, useHistory } from 'react-router-dom';
import { CaretDownOutlined, CloseOutlined, MinusOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import Logo from '../../components/Logo';
import { useAuth } from '../../auth/AuthProvider';
import { IntlContext } from '../../config/intlContext';
import { authApi } from '../../api/client';
import {
	BarsChartIcon,
	CandlestickChartIcon,
	ChartIcon,
	TabHistoryIcon,
	TabMoreIcon,
	TabTradingIcon,
	TimerIcon,
} from '../../assets/icons';
import Avatar from '../../assets/img/avatar.png';
import AssetIcon from './AssetIcon';
import Chart from './Chart';
import { TradingProvider, useNow, usePrice, useTrading } from './TradingProvider';
import { fmtClock, fmtDate, fmtDuration, fmtHM, fmtMoney, fmtPrice, fmtTime } from './format';
import styles from './Trade.module.scss';

const T = (id, values) => <FormattedMessage id={id} values={values} />;

function useClickOutside(ref, onOutside, active) {
	useEffect(() => {
		if (!active) return;
		const h = (e) => ref.current && !ref.current.contains(e.target) && onOutside();
		document.addEventListener('mousedown', h);
		document.addEventListener('touchstart', h);
		return () => {
			document.removeEventListener('mousedown', h);
			document.removeEventListener('touchstart', h);
		};
	}, [ref, onOutside, active]);
}

/* ---------- Header ---------- */

function AssetTab({ symbol }) {
	const { assetsBySymbol, active, setActive, closeTab, tabs } = useTrading();
	const asset = assetsBySymbol[symbol];
	if (!asset) return null;
	return (
		<div className={`${styles.AssetTab} ${active === symbol ? styles.AssetTabActive : ''}`}>
			<button type='button' className={styles.AssetTabMain} onClick={() => setActive(symbol)}>
				<AssetIcon asset={asset} size={22} />
				<span className={styles.AssetTabName}>{asset.name}</span>
				<span className={styles.AssetTabPct}>{asset.payoutPercent}%</span>
			</button>
			{tabs.length > 1 && (
				<button type='button' className={styles.AssetTabClose} onClick={() => closeTab(symbol)} aria-label='Close'>
					<CloseOutlined />
				</button>
			)}
		</div>
	);
}

function AssetPicker({ onClose }) {
	const { assets, openTab, active } = useTrading();
	const [q, setQ] = useState('');
	const [kind, setKind] = useState('all');
	const intl = useIntl();
	const ref = useRef(null);
	useClickOutside(ref, onClose, true);
	const list = assets.filter(
		(a) =>
			(kind === 'all' || a.kind === kind) &&
			(a.name.toLowerCase().includes(q.toLowerCase()) || a.symbol.toLowerCase().includes(q.toLowerCase())),
	);
	return (
		<div className={styles.Picker} ref={ref}>
			<div className={styles.PickerSearch}>
				<SearchOutlined />
				<input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={intl.formatMessage({ id: 'trade.search' })} />
			</div>
			<div className={styles.PickerKinds}>
				{['all', 'crypto', 'forex', 'synthetic'].map((k) => (
					<button key={k} type='button' className={kind === k ? styles.On : ''} onClick={() => setKind(k)}>
						{T(`trade.kind.${k}`)}
					</button>
				))}
			</div>
			<div className={styles.PickerList}>
				{list.map((a) => (
					<button
						key={a.symbol}
						type='button'
						disabled={!a.available}
						className={`${styles.PickerItem} ${a.symbol === active ? styles.On : ''}`}
						onClick={() => {
							openTab(a.symbol);
							onClose();
						}}
					>
						<AssetIcon asset={a} size={24} />
						<span className={styles.PickerName}>{a.name}</span>
						<PickerPrice asset={a} />
						<span className={styles.PickerPct}>{a.available ? `${a.payoutPercent}%` : T('trade.closed')}</span>
					</button>
				))}
			</div>
		</div>
	);
}

function PickerPrice({ asset }) {
	const q = usePrice(asset.symbol);
	return <span className={styles.PickerPrice}>{fmtPrice(q?.p, asset.decimals)}</span>;
}

function Balance() {
	const { account, setAccount, balances, refillDemo } = useTrading();
	const [open, setOpen] = useState(false);
	const ref = useRef(null);
	useClickOutside(ref, () => setOpen(false), open);
	const value = balances[account];
	const [whole, cents] = fmtMoney(value).split('.');
	return (
		<div className={styles.Balance} ref={ref}>
			<button type='button' className={styles.BalanceBtn} onClick={() => setOpen((o) => !o)}>
				<span className={styles.BalanceLabel}>{T(account === 'demo' ? 'trade.demoAccount' : 'trade.realAccount')}</span>
				<span className={`${styles.BalanceValue} ${account === 'demo' ? styles.Yellow : styles.Green}`}>
					{whole}
					<small>.{cents}</small>
					<CaretDownOutlined className={styles.Caret} />
				</span>
			</button>
			{open && (
				<div className={styles.BalanceMenu}>
					{['demo', 'real'].map((a) => (
						<button
							key={a}
							type='button'
							className={a === account ? styles.On : ''}
							onClick={() => {
								setAccount(a);
								setOpen(false);
							}}
						>
							<span>{T(a === 'demo' ? 'trade.demoAccount' : 'trade.realAccount')}</span>
							<b>{fmtMoney(balances[a])}</b>
						</button>
					))}
					<button
						type='button'
						className={styles.Refill}
						onClick={() => {
							refillDemo();
							setOpen(false);
						}}
					>
						{T('trade.refillDemo')}
					</button>
				</div>
			)}
		</div>
	);
}

function UserMenu() {
	const { user, logout } = useAuth();
	const { locale, setLocale } = useContext(IntlContext);
	const history = useHistory();
	const [open, setOpen] = useState(false);
	const ref = useRef(null);
	useClickOutside(ref, () => setOpen(false), open);
	const switchLang = (lang) => {
		setLocale(lang);
		authApi.updateMe({ lang }).catch(() => {});
	};
	return (
		<div className={styles.UserMenu} ref={ref}>
			<button type='button' className={styles.Avatar} onClick={() => setOpen((o) => !o)}>
				<img src={Avatar} alt='' />
				<CaretDownOutlined className={styles.Caret} />
			</button>
			{open && (
				<div className={styles.Dropdown}>
					<div className={styles.DropdownHead}>
						<b>{user?.username}</b>
						<span>ID {user?.id}</span>
					</div>
					<Link to='/personal'>{T('menu.profile')}</Link>
					<Link to='/personal/deals-history'>{T('menu.history')}</Link>
					<Link to='/personal/finances/charge'>{T('menu.finances')}</Link>
					<Link to='/personal/support'>{T('menu.support')}</Link>
					<div className={styles.Langs}>
						{['en', 'ru'].map((l) => (
							<button key={l} type='button' className={l === locale ? styles.On : ''} onClick={() => switchLang(l)}>
								{l.toUpperCase()}
							</button>
						))}
					</div>
					<button
						type='button'
						onClick={async () => {
							await logout();
							history.push('/');
						}}
					>
						{T('menu.logout')}
					</button>
				</div>
			)}
		</div>
	);
}

function Header() {
	const { tabs, account, refillDemo } = useTrading();
	const [picker, setPicker] = useState(false);
	const history = useHistory();
	return (
		<header className={styles.Header}>
			<Link to='/' className={styles.HeaderLogo}>
				<Logo size={30} className={styles.LogoFull} />
				<Logo size={30} compact className={styles.LogoCompact} />
			</Link>
			<div className={styles.Tabs}>
				<div className={styles.PickerWrap}>
					<button type='button' className={styles.AddTab} onClick={() => setPicker((p) => !p)} aria-label='Add asset'>
						<PlusOutlined />
					</button>
					{picker && <AssetPicker onClose={() => setPicker(false)} />}
				</div>
				<div className={styles.TabList}>
					{tabs.map((s) => (
						<AssetTab key={s} symbol={s} />
					))}
				</div>
			</div>
			<div className={styles.HeaderRight}>
				<Balance />
				<button
					type='button'
					className={styles.Deposit}
					onClick={() => (account === 'demo' ? refillDemo() : history.push('/personal/finances/charge'))}
				>
					<PlusOutlined className={styles.DepositIcon} />
					<span>{T(account === 'demo' ? 'trade.refillDemo' : 'trade.deposit')}</span>
				</button>
				<UserMenu />
			</div>
		</header>
	);
}

/* ---------- Left rail and panels ---------- */

function TradeRow({ t, now }) {
	const { assetsBySymbol } = useTrading();
	const asset = assetsBySymbol[t.asset];
	const open = t.status === 'open';
	const profit = t.profit;
	return (
		<div className={styles.TradeRow}>
			<div className={styles.TradeRowTop}>
				<span className={t.direction === 'up' ? styles.ArrowUp : styles.ArrowDown} />
				<AssetIcon asset={asset} size={20} />
				<span className={styles.TradeAsset}>{asset?.name || t.asset}</span>
				{open ? (
					<span className={styles.TradeTimer}>{fmtClock(new Date(t.expiresAt).getTime() - now)}</span>
				) : (
					<span className={profit > 0 ? styles.Green : profit < 0 ? styles.Red : styles.Muted}>
						{fmtMoney(profit, { sign: true })}
					</span>
				)}
			</div>
			<div className={styles.TradeRowBottom}>
				<span>
					{fmtTime(t.openedAt)} → {fmtTime(t.expiresAt)}
				</span>
				<span>{open ? fmtMoney(t.amount) : `${fmtMoney(t.amount)} · ${fmtDate(t.openedAt)}`}</span>
			</div>
		</div>
	);
}

function Panel({ kind, onClose }) {
	const { openTrades, history, account } = useTrading();
	const now = useNow(1000);
	let content;
	if (kind === 'trades') {
		const list = openTrades.filter((t) => t.account === account);
		content = list.length ? list.map((t) => <TradeRow key={t.id} t={t} now={now} />) : <p className={styles.Empty}>{T('trade.noOpen')}</p>;
	} else if (kind === 'history') {
		const list = history.filter((t) => t.account === account);
		content = (
			<>
				{list.length ? list.map((t) => <TradeRow key={t.id} t={t} now={now} />) : <p className={styles.Empty}>{T('trade.noHistory')}</p>}
				<Link to='/personal/deals-history' className={styles.PanelLink}>
					{T('trade.allTrades')}
				</Link>
			</>
		);
	} else {
		content = (
			<nav className={styles.MoreLinks}>
				<Link to='/personal'>{T('menu.profile')}</Link>
				<Link to='/personal/finances/charge'>{T('menu.finances')}</Link>
				<Link to='/personal/support'>{T('menu.support')}</Link>
				<Link to='/faq'>F.A.Q</Link>
				<Link to='/bonuses'>{T('nav.bonuses')}</Link>
				<Link to='/legal/risk'>{T('legal.risk.title')}</Link>
			</nav>
		);
	}
	return (
		<aside className={styles.Panel}>
			<div className={styles.PanelHead}>
				<h3>{T(`trade.panel.${kind}`)}</h3>
				<button type='button' onClick={onClose} aria-label='Close'>
					<CloseOutlined />
				</button>
			</div>
			<div className={styles.PanelBody}>{content}</div>
		</aside>
	);
}

function Rail({ panel, setPanel }) {
	const { openTrades, account } = useTrading();
	const count = openTrades.filter((t) => t.account === account).length;
	const items = [
		['trades', TabTradingIcon, 'trade.rail.trades', count],
		['history', TabHistoryIcon, 'trade.rail.history'],
		['more', TabMoreIcon, 'trade.rail.more'],
	];
	return (
		<nav className={styles.Rail}>
			{items.map(([key, Icon, label, badge]) => (
				<button
					key={key}
					type='button'
					className={`${styles.RailItem} ${panel === key ? styles.RailActive : ''}`}
					onClick={() => setPanel(panel === key ? null : key)}
				>
					<span className={styles.RailIcon}>
						<Icon />
						{badge ? <span className={styles.Badge}>{badge}</span> : null}
					</span>
					<span>{T(label)}</span>
				</button>
			))}
		</nav>
	);
}

/* ---------- Chart area ---------- */

const CHART_TYPES = [
	['area', ChartIcon],
	['candles', CandlestickChartIcon],
	['bars', BarsChartIcon],
];

function ChartArea() {
	const { active, assetsBySymbol, config } = useTrading();
	const asset = assetsBySymbol[active];
	const [tf, setTf] = useState(() => localStorage.getItem('qb.tf') || '5s');
	const [type, setType] = useState(() => localStorage.getItem('qb.chart') || 'area');
	const [hover, setHover] = useState(null);
	const quote = usePrice(active);
	useEffect(() => {
		try {
			localStorage.setItem('qb.tf', tf);
			localStorage.setItem('qb.chart', type);
		} catch {
			// ignore
		}
	}, [tf, type]);

	const d = asset?.decimals ?? 2;
	return (
		<section className={styles.ChartArea}>
			<div className={styles.ChartHead}>
				<div className={styles.ChartTitle}>
					<b>{asset?.name}</b>
					<span className={styles.ChartPrice}>{fmtPrice(quote?.p, d)}</span>
				</div>
				<div className={styles.ChartTools}>
					{CHART_TYPES.map(([key, Icon]) => (
						<button key={key} type='button' className={type === key ? styles.On : ''} onClick={() => setType(key)} aria-label={key}>
							<Icon />
						</button>
					))}
					<select value={tf} onChange={(e) => setTf(e.target.value)} className={styles.TfSelect} aria-label='Timeframe'>
						{config.timeframes.map((x) => (
							<option key={x} value={x}>
								{x}
							</option>
						))}
					</select>
				</div>
			</div>
			<div className={styles.ChartWrap}>
				{asset && <Chart symbol={active} tf={tf} type={type} decimals={d} onHover={setHover} />}
				{asset && !asset.available && <div className={styles.ChartClosed}>{T('trade.marketClosed')}</div>}
			</div>
			<div className={styles.Ohlc}>
				{hover && hover.open !== undefined ? (
					<>
						<span>{fmtDate(hover.time * 1000)} | {fmtTime(hover.time * 1000)}</span>
						<span>O: {fmtPrice(hover.open, d)}</span>
						<span>H: {fmtPrice(hover.high, d)}</span>
						<span>L: {fmtPrice(hover.low, d)}</span>
						<span>C: {fmtPrice(hover.close, d)}</span>
					</>
				) : hover ? (
					<>
						<span>{fmtDate(hover.time * 1000)} | {fmtTime(hover.time * 1000)}</span>
						<span>{fmtPrice(hover.value, d)}</span>
					</>
				) : (
					<span className={styles.Muted}>{T('trade.hoverHint')}</span>
				)}
			</div>
		</section>
	);
}

/* ---------- Order panel ---------- */

const AMOUNT_STEPS = [1, 2, 5, 10, 15, 20, 25, 50, 75, 100, 150, 200, 250, 500, 750, 1000, 2000, 5000, 10000];

function OrderPanel() {
	const { active, assetsBySymbol, config, placeTrade, balances, account } = useTrading();
	const asset = assetsBySymbol[active];
	const durations = config.durations;
	const [duration, setDuration] = useState(() => Number(localStorage.getItem('qb.duration')) || 60);
	const [amount, setAmount] = useState(() => Number(localStorage.getItem('qb.amount')) || 10);
	const [timeGrid, setTimeGrid] = useState(false);
	const [busy, setBusy] = useState(null);
	const [error, setError] = useState(null);
	const now = useNow(1000);
	const gridRef = useRef(null);
	useClickOutside(gridRef, () => setTimeGrid(false), timeGrid);

	useEffect(() => {
		if (durations.length && !durations.includes(duration)) setDuration(durations.includes(60) ? 60 : durations[0]);
	}, [durations, duration]);
	useEffect(() => {
		try {
			localStorage.setItem('qb.duration', String(duration));
			localStorage.setItem('qb.amount', String(amount));
		} catch {
			// ignore
		}
	}, [duration, amount]);

	const stepDuration = (dir) => {
		const i = durations.indexOf(duration);
		setDuration(durations[Math.min(durations.length - 1, Math.max(0, i + dir))]);
	};
	const stepAmount = (dir) => {
		if (dir > 0) setAmount(AMOUNT_STEPS.find((s) => s > amount) ?? config.limits.max);
		else setAmount([...AMOUNT_STEPS].reverse().find((s) => s < amount) ?? config.limits.min);
	};

	const pct = asset?.payoutPercent ?? 0;
	const profit = Math.round(amount * pct) / 100;
	const tooMuch = amount > (balances[account] ?? 0);

	const trade = async (direction) => {
		setError(null);
		setBusy(direction);
		try {
			await placeTrade({ direction, amount, duration });
		} catch (err) {
			setError(err.code || 'server_error');
		} finally {
			setBusy(null);
		}
	};

	const disabled = !asset?.available || busy !== null || !amount || amount < config.limits.min;

	return (
		<aside className={styles.Order}>
			<div className={styles.OrderBlock} ref={gridRef}>
				<label>{T('trade.expiry')}</label>
				<button type='button' className={styles.OrderValue} onClick={() => setTimeGrid((g) => !g)}>
					<TimerIcon />
					<span>{fmtHM(now + duration * 1000)}</span>
					<span className={styles.Sep}>|</span>
					<span>{fmtDuration(duration)}</span>
				</button>
				<div className={styles.Steppers}>
					<button type='button' onClick={() => stepDuration(-1)} aria-label='Shorter'>
						<MinusOutlined />
					</button>
					<button type='button' onClick={() => stepDuration(1)} aria-label='Longer'>
						<PlusOutlined />
					</button>
				</div>
				{timeGrid && (
					<div className={styles.TimeGrid}>
						{durations.map((d) => (
							<button
								key={d}
								type='button'
								className={d === duration ? styles.On : ''}
								onClick={() => {
									setDuration(d);
									setTimeGrid(false);
								}}
							>
								{fmtHM(now + d * 1000)} | {fmtDuration(d)}
							</button>
						))}
					</div>
				)}
			</div>
			<div className={styles.OrderBlock}>
				<label htmlFor='qb-amount'>{T('trade.amount')}</label>
				<div className={`${styles.OrderValue} ${tooMuch ? styles.Invalid : ''}`}>
					<span className={styles.Dollar}>$</span>
					<input
						id='qb-amount'
						inputMode='decimal'
						value={amount}
						onChange={(e) => {
							const v = e.target.value.replace(',', '.').replace(/[^\d.]/g, '');
							const n = Math.min(config.limits.max, Number(v));
							setAmount(Number.isFinite(n) ? Math.floor(n * 100) / 100 : 0);
						}}
					/>
				</div>
				<div className={styles.Steppers}>
					<button type='button' onClick={() => stepAmount(-1)} aria-label='Less'>
						<MinusOutlined />
					</button>
					<button type='button' onClick={() => stepAmount(1)} aria-label='More'>
						<PlusOutlined />
					</button>
				</div>
			</div>
			<div className={styles.Profit}>
				<span>{T('trade.profit')}</span>
				<b className={styles.Green}>+{fmtMoney(profit)}</b>
			</div>
			<button type='button' className={styles.Up} disabled={disabled} onClick={() => trade('up')}>
				<span className={styles.UpArrow} />
				<b>{pct}%</b>
				<small>{T('trade.up')}</small>
			</button>
			<button type='button' className={styles.Down} disabled={disabled} onClick={() => trade('down')}>
				<small>{T('trade.down')}</small>
				<b>{pct}%</b>
				<span className={styles.DownArrow} />
			</button>
			{error && <div className={styles.OrderError}>{T(`error.${error}`)}</div>}
		</aside>
	);
}

/* ---------- Toasts ---------- */

function Toasts() {
	const { toasts, dismissToast, assetsBySymbol } = useTrading();
	return (
		<div className={styles.Toasts}>
			{toasts.map(({ id, kind, trade: t }) => {
				const asset = assetsBySymbol[t.asset];
				const won = t.status === 'won';
				const title =
					kind === 'opened' ? 'trade.toast.opened' : won ? 'trade.toast.won' : t.status === 'lost' ? 'trade.toast.lost' : 'trade.toast.returned';
				return (
					<button type='button' key={id} className={`${styles.Toast} ${kind === 'opened' || won ? styles.ToastGood : t.status === 'lost' ? styles.ToastBad : ''}`} onClick={() => dismissToast(id)}>
						<div className={styles.ToastHead}>{T(title)}</div>
						<div className={styles.ToastBody}>
							<span className={t.direction === 'up' ? styles.ArrowUp : styles.ArrowDown} />
							<b>{asset?.name || t.asset}</b>
							<span className={styles.ToastMoney}>
								{kind === 'opened' ? fmtMoney(t.amount) : fmtMoney(t.profit, { sign: true })}
							</span>
						</div>
					</button>
				);
			})}
		</div>
	);
}

/* ---------- Page ---------- */

function Terminal() {
	const [panel, setPanel] = useState(null);
	const { status } = useTrading();
	useEffect(() => {
		document.body.classList.add(styles.NoScroll);
		return () => document.body.classList.remove(styles.NoScroll);
	}, []);
	return (
		<div className={styles.Terminal}>
			<Header />
			<div className={styles.Body}>
				<Rail panel={panel} setPanel={setPanel} />
				{panel && <Panel kind={panel} onClose={() => setPanel(null)} />}
				<ChartArea />
				<OrderPanel />
			</div>
			<Toasts />
			{status === 'offline' && <div className={styles.Offline}>{T('trade.reconnecting')}</div>}
			<div className={styles.Rotate}>
				<div className={styles.RotatePhone} />
				<p>{T('trade.rotate')}</p>
			</div>
		</div>
	);
}

export default function TradePage() {
	const content = useMemo(() => <Terminal />, []);
	return <TradingProvider>{content}</TradingProvider>;
}

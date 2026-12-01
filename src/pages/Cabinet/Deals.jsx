import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cabinetApi } from '../../api/client';
import { tradingApi } from '../../api/trading';
import AssetIcon from '../Trade/AssetIcon';
import { fmtDate, fmtMoney, fmtPrice, fmtTime } from '../Trade/format';
import { Card, Empty, Pill, T, Tabs, useLoad } from './ui';
import styles from './Cabinet.module.scss';

const PAGE = 50;

export default function Deals() {
	const [account, setAccount] = useState('real');
	const [trades, setTrades] = useState([]);
	const [more, setMore] = useState(false);
	const [loading, setLoading] = useState(true);
	const assets = useLoad(() => tradingApi.assets().then((r) => Object.fromEntries(r.assets.map((a) => [a.symbol, a]))), []);
	const stats = useLoad(() => cabinetApi.stats(account), [account]);

	const load = async (before) => {
		setLoading(true);
		try {
			const { trades: list } = await cabinetApi.trades({ account, limit: PAGE, before });
			setTrades((t) => (before ? [...t, ...list] : list));
			setMore(list.length === PAGE);
		} finally {
			setLoading(false);
		}
	};
	useEffect(() => {
		setTrades([]);
		load();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [account]);

	const s = stats.data;
	const bySymbol = assets.data || {};
	return (
		<>
			<h1 className={styles.Title}>{T('menu.history')}</h1>
			<Tabs
				value={account}
				onChange={setAccount}
				items={[
					['real', T('trade.realAccount')],
					['demo', T('trade.demoAccount')],
				]}
			/>
			<div className={styles.Grid3}>
				<div className={styles.Stat}>
					<span>{T('deals.total')}</span>
					<b>{s ? s.finished : '—'}</b>
				</div>
				<div className={styles.Stat}>
					<span>{T('menu.successRate')}</span>
					<b>{s?.finished ? `${Math.round(s.winRate * 100)}%` : '—'}</b>
				</div>
				<div className={styles.Stat}>
					<span>{T('deals.profit')}</span>
					<b className={s?.profit > 0 ? styles.Green : s?.profit < 0 ? styles.Red : ''}>{s ? fmtMoney(s.profit, { sign: true }) : '—'}</b>
				</div>
			</div>
			<Card>
				{!trades.length && !loading ? (
					<Empty>
						{T('deals.empty')} <Link to='/trade'>{T('deals.start')}</Link>
					</Empty>
				) : (
					<div className={styles.TableWrap}>
						<table className={styles.Table}>
							<thead>
								<tr>
									<th>{T('deals.asset')}</th>
									<th>{T('deals.time')}</th>
									<th>{T('deals.prices')}</th>
									<th className={styles.Right}>{T('trade.amount')}</th>
									<th className={styles.Right}>{T('trade.profit')}</th>
									<th className={styles.Right}>{T('deals.result')}</th>
								</tr>
							</thead>
							<tbody>
								{trades.map((t) => {
									const a = bySymbol[t.asset];
									const d = a?.decimals ?? 5;
									return (
										<tr key={t.id}>
											<td>
												<span className={styles.Asset}>
													<span className={`${styles.Dir} ${t.direction === 'up' ? styles.DirUp : styles.DirDown}`} />
													<AssetIcon asset={a} size={22} />
													{a?.name || t.asset}
												</span>
											</td>
											<td className={styles.Nowrap}>
												{fmtDate(t.openedAt)}
												<div className={styles.Muted}>
													{fmtTime(t.openedAt)} → {fmtTime(t.expiresAt)}
												</div>
											</td>
											<td className={styles.Nowrap}>
												{fmtPrice(t.openPrice, d)}
												<div className={styles.Muted}>{t.closePrice !== null ? fmtPrice(t.closePrice, d) : '…'}</div>
											</td>
											<td className={styles.Right}>{fmtMoney(t.amount)}</td>
											<td className={`${styles.Right} ${t.profit > 0 ? styles.Green : t.profit < 0 ? styles.Red : ''}`}>
												{t.profit === null ? '—' : fmtMoney(t.profit, { sign: true })}
											</td>
											<td className={styles.Right}>
												<Pill value={t.status} prefix='deals.status' />
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				)}
				{more && (
					<div className={styles.More}>
						<button type='button' className={`${styles.Btn} ${styles.BtnGhost}`} disabled={loading} onClick={() => load(trades[trades.length - 1].id)}>
							{T('common.more')}
						</button>
					</div>
				)}
			</Card>
		</>
	);
}

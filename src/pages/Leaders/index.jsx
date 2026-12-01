import { useState } from 'react';
import { Link } from 'react-router-dom';
import { cabinetApi } from '../../api/client';
import { useAuth } from '../../auth/AuthProvider';
import CabinetLayout from '../Cabinet/Layout';
import { Avatar, Card, Empty, StatusBadge, T, Tabs, useLoad } from '../Cabinet/ui';
import { fmtMoney } from '../Trade/format';
import styles from '../Cabinet/Cabinet.module.scss';

export default function Leaders() {
	const { user } = useAuth();
	const [period, setPeriod] = useState('day');
	const res = useLoad(() => cabinetApi.leaders(period), [period]);
	const list = res.data?.leaders || [];
	const top = list.slice(0, 3);
	return (
		<CabinetLayout side={false}>
			<h1 className={styles.Title}>{T('leaders.title')}</h1>
			<p className={styles.Lead}>{T('leaders.lead')}</p>
			<Tabs
				value={period}
				onChange={setPeriod}
				items={[
					['day', T('leaders.day')],
					['week', T('leaders.week')],
					['month', T('leaders.month')],
				]}
			/>
			{!list.length ? (
				<Card>
					<Empty>
						{res.loading ? '…' : T('leaders.empty')}{' '}
						{!res.loading && <Link to={user ? '/trade' : '/register'}>{T('leaders.cta')}</Link>}
					</Empty>
				</Card>
			) : (
				<>
					<div className={styles.Podium}>
						{top.map((l) => (
							<div key={l.id} className={styles.PodiumCard}>
								<span className={`${styles.Place} ${styles[`Place${l.place}`]}`}>{l.place}</span>
								<Avatar src={l.avatarUrl} />
								<b>{l.name}</b>
								<StatusBadge status={l.status} />
								<span className={styles.PodiumProfit}>{fmtMoney(l.profit, { sign: true })}</span>
								<span className={styles.Muted}>
									{T('leaders.trades', { n: l.trades })} · {l.winRate}%
								</span>
							</div>
						))}
					</div>
					<Card>
						<div className={styles.TableWrap}>
							<table className={styles.Table}>
								<thead>
									<tr>
										<th>#</th>
										<th>{T('leaders.trader')}</th>
										<th>{T('profile.country')}</th>
										<th className={styles.Right}>{T('leaders.deals')}</th>
										<th className={styles.Right}>{T('menu.successRate')}</th>
										<th className={styles.Right}>{T('trade.profit')}</th>
									</tr>
								</thead>
								<tbody>
									{list.map((l) => (
										<tr key={l.id}>
											<td>{l.place}</td>
											<td>
												<span className={styles.Asset}>
													<Avatar src={l.avatarUrl} small />
													{l.name}
													{l.status !== 'standard' && <StatusBadge status={l.status} />}
												</span>
											</td>
											<td className={styles.Muted}>{l.country || '—'}</td>
											<td className={styles.Right}>{l.trades}</td>
											<td className={styles.Right}>{l.winRate}%</td>
											<td className={`${styles.Right} ${styles.Green}`}>{fmtMoney(l.profit, { sign: true })}</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</Card>
				</>
			)}
		</CabinetLayout>
	);
}

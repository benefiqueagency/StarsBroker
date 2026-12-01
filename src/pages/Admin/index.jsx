import { useContext, useEffect, useState } from 'react';
import { Redirect } from 'react-router-dom';
import { CloseOutlined } from '@ant-design/icons';
import { adminApi } from '../../api/client';
import { useAuth } from '../../auth/AuthProvider';
import { IntlContext } from '../../config/intlContext';
import CabinetLayout from '../Cabinet/Layout';
import { Avatar, Card, Empty, Field, Pill, StatusBadge, Tabs, useErrorText, useLoad } from '../Cabinet/ui';
import { Thread } from '../Cabinet/Support';
import { fmtDate, fmtHM, fmtMoney } from '../Trade/format';
import styles from '../Cabinet/Cabinet.module.scss';

// The admin panel is internal, so its words live here instead of the public locale files.
const WORDS = {
	en: {
		title: 'Admin panel',
		overview: 'Overview',
		users: 'Users',
		withdrawals: 'Withdrawals',
		tickets: 'Support',
		assets: 'Assets',
		log: 'Log',
		usersTotal: 'Users',
		usersDay: 'New in 24h',
		kycPending: 'KYC waiting',
		ticketsOpen: 'Open tickets',
		withdrawalsPending: 'Withdrawals waiting',
		realBalance: 'Money on real accounts',
		tradesDay: 'Trades in 24h',
		houseDay: 'Platform result 24h',
		search: 'Email, name or ID',
		all: 'All',
		user: 'User',
		kyc: 'KYC',
		real: 'Real',
		demo: 'Demo',
		status: 'Status',
		joined: 'Joined',
		blocked: 'Blocked',
		block: 'Block',
		unblock: 'Unblock',
		makeAdmin: 'Make admin',
		removeAdmin: 'Remove admin',
		vipStatus: 'Account status',
		balance: 'Change balance',
		account: 'Account',
		kind: 'Type',
		amount: 'Amount',
		note: 'Comment',
		apply: 'Apply',
		approve: 'Approve',
		reject: 'Reject',
		paid: 'Mark as paid',
		documents: 'Documents',
		noDocs: 'No documents uploaded.',
		profile: 'Profile',
		trades: 'Trades',
		profit: 'Profit',
		date: 'Date',
		method: 'Method',
		details: 'Details',
		payout: 'Payout %',
		enabled: 'On',
		available: 'Quotes',
		save: 'Save',
		saved: 'Saved',
		reply: 'Reply',
		send: 'Send',
		close: 'Close ticket',
		empty: 'Nothing here.',
		more: 'Show more',
		team: 'Support',
		action: 'Action',
		admin: 'Admin',
		target: 'User',
		reasonHint: 'Reason, the user will see it',
		deposit: 'Deposit',
		bonus: 'Bonus',
		adjustment: 'Correction (+/−)',
		history: 'Money history',
	},
	ru: {
		title: 'Админка',
		overview: 'Сводка',
		users: 'Пользователи',
		withdrawals: 'Выводы',
		tickets: 'Поддержка',
		assets: 'Активы',
		log: 'Журнал',
		usersTotal: 'Пользователи',
		usersDay: 'Новые за 24 ч',
		kycPending: 'Ждут KYC',
		ticketsOpen: 'Открытые тикеты',
		withdrawalsPending: 'Ждут вывода',
		realBalance: 'Деньги на реальных счетах',
		tradesDay: 'Сделки за 24 ч',
		houseDay: 'Результат платформы 24 ч',
		search: 'Email, имя или ID',
		all: 'Все',
		user: 'Пользователь',
		kyc: 'KYC',
		real: 'Реальный',
		demo: 'Демо',
		status: 'Статус',
		joined: 'Регистрация',
		blocked: 'Заблокирован',
		block: 'Заблокировать',
		unblock: 'Разблокировать',
		makeAdmin: 'Сделать админом',
		removeAdmin: 'Снять админа',
		vipStatus: 'Статус счёта',
		balance: 'Изменить баланс',
		account: 'Счёт',
		kind: 'Тип',
		amount: 'Сумма',
		note: 'Комментарий',
		apply: 'Применить',
		approve: 'Одобрить',
		reject: 'Отклонить',
		paid: 'Выплачено',
		documents: 'Документы',
		noDocs: 'Документы не загружены.',
		profile: 'Профиль',
		trades: 'Сделки',
		profit: 'Прибыль',
		date: 'Дата',
		method: 'Способ',
		details: 'Реквизиты',
		payout: 'Выплата %',
		enabled: 'Вкл',
		available: 'Котировки',
		save: 'Сохранить',
		saved: 'Сохранено',
		reply: 'Ответ',
		send: 'Отправить',
		close: 'Закрыть тикет',
		empty: 'Пусто.',
		more: 'Показать ещё',
		team: 'Поддержка',
		action: 'Действие',
		admin: 'Админ',
		target: 'Пользователь',
		reasonHint: 'Причина, её увидит пользователь',
		deposit: 'Пополнение',
		bonus: 'Бонус',
		adjustment: 'Корректировка (+/−)',
		history: 'Движение денег',
	},
};

function useWords() {
	const { locale } = useContext(IntlContext);
	return WORDS[locale] || WORDS.en;
}

const money = (n) => fmtMoney(Number(n));

function Overview({ go }) {
	const w = useWords();
	const s = useLoad(() => adminApi.stats(), []).data;
	const tiles = [
		['usersTotal', s?.users, 'users'],
		['usersDay', s?.usersDay, 'users'],
		['kycPending', s?.kycPending, 'kyc'],
		['withdrawalsPending', s?.withdrawalsPending, 'withdrawals'],
		['ticketsOpen', s?.ticketsOpen, 'tickets'],
		['tradesDay', s?.tradesDay],
		['realBalance', s && money(s.realBalance)],
		['houseDay', s && money(s.houseDay)],
	];
	return (
		<div className={styles.Grid4}>
			{tiles.map(([k, v, to]) => (
				<button
					key={k}
					type='button'
					className={styles.Stat}
					style={{ textAlign: 'left', cursor: to ? 'pointer' : 'default', color: 'inherit', font: 'inherit' }}
					onClick={() => to && go(to)}
				>
					<span>{w[k]}</span>
					<b>{v ?? '—'}</b>
				</button>
			))}
		</div>
	);
}

function UserDrawer({ id, onClose, onChanged }) {
	const w = useWords();
	const errText = useErrorText();
	const { user: me } = useAuth();
	const d = useLoad(() => adminApi.user(id), [id]);
	const [bal, setBal] = useState({ account: 'real', kind: 'deposit', amount: '', note: '' });
	const [kycNote, setKycNote] = useState('');
	const [msg, setMsg] = useState(null);
	const run = async (fn) => {
		setMsg(null);
		try {
			await fn();
			await d.reload();
			onChanged();
			setMsg({ ok: true });
		} catch (err) {
			setMsg({ error: err });
		}
	};
	const u = d.data?.user;
	return (
		<div className={styles.Overlay} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
			<div className={styles.Drawer}>
				<div className={styles.DrawerHead}>
					<div className={styles.Asset}>
						<Avatar src={u?.avatarUrl} small />
						<h2>{u ? `${u.username} · #${u.id}` : '…'}</h2>
					</div>
					<button type='button' onClick={onClose} aria-label='Close'>
						<CloseOutlined />
					</button>
				</div>
				{msg?.error && <div className={`${styles.Notice} ${styles.NoticeRed}`}>{errText(msg.error)}</div>}
				{msg?.ok && <div className={`${styles.Notice} ${styles.NoticeGreen}`}>{w.saved}</div>}
				{u && (
					<>
						<Card title={w.profile}>
							<div className={styles.Kv}>
								<span>Email</span>
								<div>{u.email} {u.emailVerified ? '✓' : ''}</div>
								<span>{w.user}</span>
								<div>{u.fullName || '—'}</div>
								<span>Country / Phone</span>
								<div>
									{u.country || '—'} · {u.phone || '—'}
								</div>
								<span>Birth date</span>
								<div>{u.birthDate || '—'}</div>
								<span>{w.joined}</span>
								<div>{fmtDate(u.createdAt)}</div>
								<span>{w.real}</span>
								<div className={styles.Green}>{money(u.accounts.find((a) => a.type === 'real')?.balance)}</div>
								<span>{w.demo}</span>
								<div>{money(u.accounts.find((a) => a.type === 'demo')?.balance)}</div>
								<span>{w.trades}</span>
								<div>
									{w.real}: {d.data.stats.real?.trades ?? 0} ({money(d.data.stats.real?.profit ?? 0)}) · {w.demo}: {d.data.stats.demo?.trades ?? 0}
								</div>
							</div>
						</Card>

						<Card title={w.vipStatus}>
							<div className={styles.Actions}>
								{['standard', 'premium', 'vip'].map((s) => (
									<button
										key={s}
										type='button'
										className={`${styles.Btn} ${styles.BtnSmall} ${u.status === s ? '' : styles.BtnGhost}`}
										onClick={() => run(() => adminApi.updateUser(u.id, { status: s }))}
									>
										<StatusBadge status={s} />
									</button>
								))}
							</div>
							<div className={styles.Actions} style={{ marginTop: 12 }}>
								<button type='button' className={`${styles.Btn} ${styles.BtnSmall} ${u.blocked ? '' : styles.BtnDanger}`} disabled={u.id === me?.id} onClick={() => run(() => adminApi.updateUser(u.id, { blocked: !u.blocked }))}>
									{u.blocked ? w.unblock : w.block}
								</button>
								<button type='button' className={`${styles.Btn} ${styles.BtnSmall} ${styles.BtnGhost}`} disabled={u.id === me?.id} onClick={() => run(() => adminApi.updateUser(u.id, { role: u.role === 'admin' ? 'user' : 'admin' }))}>
									{u.role === 'admin' ? w.removeAdmin : w.makeAdmin}
								</button>
							</div>
						</Card>

						<Card title={w.balance}>
							<form
								className={styles.Form}
								onSubmit={(e) => {
									e.preventDefault();
									run(async () => {
										await adminApi.changeBalance(u.id, { ...bal, amount: Math.round(Number(bal.amount) * 100) / 100, note: bal.note || undefined });
										setBal((b) => ({ ...b, amount: '', note: '' }));
									});
								}}
							>
								<div className={styles.Inline}>
									<Field label={w.account}>
										<select value={bal.account} onChange={(e) => setBal({ ...bal, account: e.target.value })}>
											<option value='real'>{w.real}</option>
											<option value='demo'>{w.demo}</option>
										</select>
									</Field>
									<Field label={w.kind}>
										<select value={bal.kind} onChange={(e) => setBal({ ...bal, kind: e.target.value })}>
											<option value='deposit'>{w.deposit}</option>
											<option value='bonus'>{w.bonus}</option>
											<option value='adjustment'>{w.adjustment}</option>
										</select>
									</Field>
									<Field label={w.amount}>
										<input inputMode='decimal' value={bal.amount} onChange={(e) => setBal({ ...bal, amount: e.target.value.replace(',', '.').replace(/[^\d.-]/g, '') })} />
									</Field>
								</div>
								<Field label={w.note}>
									<input value={bal.note} onChange={(e) => setBal({ ...bal, note: e.target.value })} maxLength={300} />
								</Field>
								<div>
									<button className={styles.Btn} disabled={!Number(bal.amount)}>
										{w.apply}
									</button>
								</div>
							</form>
						</Card>

						<Card title={w.kyc} actions={<Pill value={u.kyc.status} prefix='kyc.st' />}>
							<div className={styles.Form}>
								{d.data.documents.length ? (
									<div className={styles.Thumbs}>
										{d.data.documents.map((doc) => (
											<a key={doc.kind} href={adminApi.documentUrl(u.id, doc.kind)} target='_blank' rel='noreferrer'>
												{doc.mime.startsWith('image/') ? <img src={adminApi.documentUrl(u.id, doc.kind)} alt='' /> : <div style={{ padding: 30 }}>PDF</div>}
												<span>{doc.kind}</span>
											</a>
										))}
									</div>
								) : (
									<span className={styles.Muted}>{w.noDocs}</span>
								)}
								{u.kyc.note && <span className={styles.Muted}>{u.kyc.note}</span>}
								<Field label={w.reasonHint}>
									<input value={kycNote} onChange={(e) => setKycNote(e.target.value)} maxLength={500} />
								</Field>
								<div className={styles.Actions}>
									<button type='button' className={styles.Btn} onClick={() => run(() => adminApi.decideKyc(u.id, 'approve', kycNote || undefined))}>
										{w.approve}
									</button>
									<button type='button' className={`${styles.Btn} ${styles.BtnDanger}`} onClick={() => run(() => adminApi.decideKyc(u.id, 'reject', kycNote || undefined))}>
										{w.reject}
									</button>
								</div>
							</div>
						</Card>

						<Card title={w.history}>
							{!d.data.transactions.length ? (
								<Empty>{w.empty}</Empty>
							) : (
								<div className={styles.TableWrap}>
									<table className={styles.Table}>
										<tbody>
											{d.data.transactions.map((t) => (
												<tr key={t.id}>
													<td className={styles.Nowrap}>{fmtDate(t.createdAt)}</td>
													<td>
														{t.kind} · {t.account}
														<div className={styles.Muted}>{t.note || t.details}</div>
													</td>
													<td className={styles.Right}>{fmtMoney(t.amount, { sign: true })}</td>
													<td className={styles.Right}>
														<Pill value={t.status} prefix='finance.st' />
													</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							)}
						</Card>
					</>
				)}
			</div>
		</div>
	);
}

function Users({ kycOnly }) {
	const w = useWords();
	const [q, setQ] = useState('');
	const [kyc, setKyc] = useState(kycOnly ? 'pending' : '');
	const [open, setOpen] = useState(null);
	const [limit, setLimit] = useState(50);
	const list = useLoad(() => adminApi.users({ q, kyc, limit }), [q, kyc, limit]);
	const users = list.data?.users || [];
	return (
		<Card
			actions={
				<div className={styles.Inline} style={{ width: '100%' }}>
					<Field label={w.search}>
						<input value={q} onChange={(e) => setQ(e.target.value)} />
					</Field>
					<Field label={w.kyc}>
						<select value={kyc} onChange={(e) => setKyc(e.target.value)}>
							<option value=''>{w.all}</option>
							{['pending', 'approved', 'rejected', 'none'].map((s) => (
								<option key={s} value={s}>
									{s}
								</option>
							))}
						</select>
					</Field>
				</div>
			}
		>
			{!users.length ? (
				<Empty>{list.loading ? '…' : w.empty}</Empty>
			) : (
				<div className={styles.TableWrap}>
					<table className={styles.Table}>
						<thead>
							<tr>
								<th>{w.user}</th>
								<th>{w.status}</th>
								<th>{w.kyc}</th>
								<th className={styles.Right}>{w.real}</th>
								<th className={styles.Right}>{w.joined}</th>
							</tr>
						</thead>
						<tbody>
							{users.map((u) => (
								<tr key={u.id} className={styles.Clickable} onClick={() => setOpen(u.id)}>
									<td>
										<span className={styles.Asset}>
											<Avatar src={u.avatarUrl} small />
											<span>
												{u.username} <span className={styles.Muted}>#{u.id}</span>
												{u.role === 'admin' && <span className={styles.Green}> · {w.admin}</span>}
												{u.blocked && <span className={styles.Red}> · {w.blocked}</span>}
												<div className={styles.Muted}>{u.email}</div>
											</span>
										</span>
									</td>
									<td>
										<StatusBadge status={u.status} />
									</td>
									<td>
										<Pill value={u.kyc.status} prefix='kyc.st' />
									</td>
									<td className={`${styles.Right} ${styles.Green}`}>{money(u.balances.real)}</td>
									<td className={`${styles.Right} ${styles.Nowrap}`}>{fmtDate(u.createdAt)}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
			{users.length < (list.data?.total ?? 0) && (
				<div className={styles.More}>
					<button type='button' className={`${styles.Btn} ${styles.BtnGhost}`} onClick={() => setLimit((l) => l + 50)}>
						{w.more}
					</button>
				</div>
			)}
			{open && <UserDrawer id={open} onClose={() => setOpen(null)} onChanged={list.reload} />}
		</Card>
	);
}

function Withdrawals() {
	const w = useWords();
	const errText = useErrorText();
	const [status, setStatus] = useState('pending');
	const list = useLoad(() => adminApi.withdrawals({ status }), [status]);
	const [error, setError] = useState(null);
	const decide = async (t, decision) => {
		setError(null);
		try {
			await adminApi.decideWithdrawal(t.id, decision);
			list.reload();
		} catch (err) {
			setError(err);
		}
	};
	const rows = list.data?.withdrawals || [];
	return (
		<Card
			actions={
				<Tabs
					value={status}
					onChange={setStatus}
					items={['pending', 'done', 'rejected', 'cancelled'].map((s) => [s, s])}
				/>
			}
		>
			{error && <div className={styles.Error}>{errText(error)}</div>}
			{!rows.length ? (
				<Empty>{w.empty}</Empty>
			) : (
				<div className={styles.TableWrap}>
					<table className={styles.Table}>
						<thead>
							<tr>
								<th>{w.date}</th>
								<th>{w.user}</th>
								<th>{w.method}</th>
								<th className={styles.Right}>{w.amount}</th>
								<th />
							</tr>
						</thead>
						<tbody>
							{rows.map((t) => (
								<tr key={t.id}>
									<td className={styles.Nowrap}>
										{fmtDate(t.createdAt)} <span className={styles.Muted}>{fmtHM(t.createdAt)}</span>
									</td>
									<td>
										{t.user.username} <span className={styles.Muted}>#{t.user.id}</span>
										<div className={styles.Muted}>{t.user.email}</div>
									</td>
									<td>
										{t.method}
										<div className={styles.Muted}>{t.details}</div>
									</td>
									<td className={styles.Right}>{money(-t.amount)}</td>
									<td className={styles.Right}>
										{t.status === 'pending' ? (
											<div className={styles.Actions} style={{ justifyContent: 'flex-end' }}>
												<button type='button' className={`${styles.Btn} ${styles.BtnSmall}`} onClick={() => decide(t, 'paid')}>
													{w.paid}
												</button>
												<button type='button' className={`${styles.Btn} ${styles.BtnSmall} ${styles.BtnDanger}`} onClick={() => decide(t, 'reject')}>
													{w.reject}
												</button>
											</div>
										) : (
											<Pill value={t.status} prefix='finance.st' />
										)}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</Card>
	);
}

function Tickets() {
	const w = useWords();
	const [status, setStatus] = useState('open');
	const [open, setOpen] = useState(null);
	const list = useLoad(() => adminApi.tickets({ status: status === 'all' ? undefined : status }), [status]);
	const t = useLoad(() => (open ? adminApi.ticket(open) : Promise.resolve(null)), [open]);
	const [reply, setReply] = useState('');
	const send = async (e) => {
		e.preventDefault();
		await adminApi.replyTicket(open, reply);
		setReply('');
		t.reload();
		list.reload();
	};
	const rows = list.data?.tickets || [];
	return (
		<div className={styles.Grid2}>
			<Card actions={<Tabs value={status} onChange={setStatus} items={['open', 'answered', 'closed', 'all'].map((s) => [s, s === 'all' ? w.all : s])} />}>
				{!rows.length ? (
					<Empty>{w.empty}</Empty>
				) : (
					<div className={styles.List}>
						{rows.map((r) => (
							<button key={r.id} type='button' className={styles.TicketRow} style={open === r.id ? { borderColor: '#83F6B1' } : undefined} onClick={() => setOpen(r.id)}>
								<span className={styles.TicketTop}>
									<b>{r.subject}</b>
									<Pill value={r.status} prefix='support.st' />
								</span>
								<span className={styles.TicketText}>{r.lastMessage}</span>
								<span className={styles.Muted} style={{ fontSize: 12 }}>
									{r.user.username} · {fmtDate(r.updatedAt)} {fmtHM(r.updatedAt)}
								</span>
							</button>
						))}
					</div>
				)}
			</Card>
			{t.data && (
				<Card title={t.data.ticket.subject} actions={<span className={styles.Muted}>{t.data.ticket.user.email}</span>}>
					<div className={styles.Form}>
						<Thread messages={t.data.messages} staffLabel={w.team} userLabel={t.data.ticket.user.username} />
						<form className={styles.Form} onSubmit={send}>
							<Field label={w.reply}>
								<textarea value={reply} onChange={(e) => setReply(e.target.value)} style={{ minHeight: 80 }} />
							</Field>
							<div className={styles.Actions}>
								<button className={styles.Btn} disabled={!reply.trim()}>
									{w.send}
								</button>
								{t.data.ticket.status !== 'closed' && (
									<button
										type='button'
										className={`${styles.Btn} ${styles.BtnGhost}`}
										onClick={async () => {
											await adminApi.closeTicket(open);
											t.reload();
											list.reload();
										}}
									>
										{w.close}
									</button>
								)}
							</div>
						</form>
					</div>
				</Card>
			)}
		</div>
	);
}

function AssetRow({ a, onSaved }) {
	const w = useWords();
	const [pct, setPct] = useState(a.payoutPercent);
	const [enabled, setEnabled] = useState(a.enabled);
	const dirty = pct !== a.payoutPercent || enabled !== a.enabled;
	return (
		<tr>
			<td>
				{a.name} <span className={styles.Muted}>{a.symbol}</span>
			</td>
			<td className={styles.Muted}>{a.kind}</td>
			<td>{a.available ? <span className={styles.Green}>●</span> : <span className={styles.Red}>●</span>}</td>
			<td>
				<input type='checkbox' checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
			</td>
			<td className={styles.Field} style={{ maxWidth: 90 }}>
				<input type='number' min={1} max={100} value={pct} onChange={(e) => setPct(Number(e.target.value))} />
			</td>
			<td className={styles.Right}>
				<button
					type='button'
					className={`${styles.Btn} ${styles.BtnSmall}`}
					disabled={!dirty || pct < 1 || pct > 100}
					onClick={async () => {
						await adminApi.updateAsset(a.symbol, { payoutPercent: pct, enabled });
						onSaved();
					}}
				>
					{w.save}
				</button>
			</td>
		</tr>
	);
}

function Assets() {
	const w = useWords();
	const list = useLoad(() => adminApi.assets(), []);
	return (
		<Card>
			<div className={styles.TableWrap}>
				<table className={styles.Table}>
					<thead>
						<tr>
							<th>{w.assets}</th>
							<th>{w.kind}</th>
							<th>{w.available}</th>
							<th>{w.enabled}</th>
							<th>{w.payout}</th>
							<th />
						</tr>
					</thead>
					<tbody>
						{(list.data?.assets || []).map((a) => (
							<AssetRow key={`${a.symbol}${a.payoutPercent}${a.enabled}`} a={a} onSaved={list.reload} />
						))}
					</tbody>
				</table>
			</div>
		</Card>
	);
}

function Log() {
	const w = useWords();
	const list = useLoad(() => adminApi.log({ limit: 100 }), []);
	const rows = list.data?.log || [];
	return (
		<Card>
			{!rows.length ? (
				<Empty>{w.empty}</Empty>
			) : (
				<div className={styles.TableWrap}>
					<table className={styles.Table}>
						<thead>
							<tr>
								<th>{w.date}</th>
								<th>{w.admin}</th>
								<th>{w.action}</th>
								<th>{w.target}</th>
								<th>{w.details}</th>
							</tr>
						</thead>
						<tbody>
							{rows.map((l) => (
								<tr key={l.id}>
									<td className={styles.Nowrap}>
										{fmtDate(l.createdAt)} {fmtHM(l.createdAt)}
									</td>
									<td>{l.admin}</td>
									<td>{l.action}</td>
									<td>{l.target ? `${l.target.username} #${l.target.id}` : '—'}</td>
									<td className={styles.Muted} style={{ fontSize: 12 }}>
										{l.data ? JSON.stringify(l.data) : ''}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</Card>
	);
}

export default function Admin() {
	const { user } = useAuth();
	const w = useWords();
	const [tab, setTab] = useState(() => sessionStorage.getItem('qb.admin.tab') || 'overview');
	useEffect(() => {
		try {
			sessionStorage.setItem('qb.admin.tab', tab);
		} catch {
			// ignore
		}
	}, [tab]);
	if (user && user.role !== 'admin') return <Redirect to='/personal' />;
	const sections = { overview: <Overview go={setTab} />, users: <Users />, kyc: <Users kycOnly />, withdrawals: <Withdrawals />, tickets: <Tickets />, assets: <Assets />, log: <Log /> };
	return (
		<CabinetLayout side={false}>
			<h1 className={styles.Title}>{w.title}</h1>
			<Tabs
				value={tab}
				onChange={setTab}
				items={[
					['overview', w.overview],
					['users', w.users],
					['kyc', w.kyc],
					['withdrawals', w.withdrawals],
					['tickets', w.tickets],
					['assets', w.assets],
					['log', w.log],
				]}
			/>
			<div key={tab}>{sections[tab]}</div>
		</CabinetLayout>
	);
}

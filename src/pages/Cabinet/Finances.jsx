import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { useAuth } from '../../auth/AuthProvider';
import { cabinetApi } from '../../api/client';
import { fmtDate, fmtMoney, fmtTime } from '../Trade/format';
import { Card, Empty, Field, Pill, T, useErrorText, useLoad } from './ui';
import styles from './Cabinet.module.scss';

function Withdraw({ onDone }) {
	const { user, setUser } = useAuth();
	const intl = useIntl();
	const errText = useErrorText();
	const [form, setForm] = useState({ amount: '', method: 'card', details: '' });
	const [state, setState] = useState({});
	const approved = user.kyc?.status === 'approved';
	const submit = async (e) => {
		e.preventDefault();
		setState({ busy: true });
		try {
			const { balance } = await cabinetApi.withdraw({ ...form, amount: Math.round(Number(form.amount) * 100) / 100 });
			setUser((u) => ({ ...u, accounts: u.accounts.map((a) => (a.type === 'real' ? { ...a, balance } : a)) }));
			setForm({ amount: '', method: form.method, details: '' });
			setState({ ok: true });
			onDone();
		} catch (err) {
			setState({ error: err });
		}
	};
	return (
		<Card title={T('finance.withdraw')}>
			{!approved ? (
				<div className={styles.Form}>
					<div className={styles.Notice}>{T('finance.kycFirst')}</div>
					<div>
						<Link to='/personal' className={`${styles.Btn} ${styles.BtnGhost}`}>
							{T('finance.goVerify')}
						</Link>
					</div>
				</div>
			) : (
				<form className={styles.Form} onSubmit={submit}>
					<div className={styles.Fields}>
						<Field label={T('finance.amount')}>
							<input inputMode='decimal' value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value.replace(',', '.').replace(/[^\d.]/g, '') })} placeholder='100' />
						</Field>
						<Field label={T('finance.method')}>
							<select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
								<option value='card'>{intl.formatMessage({ id: 'finance.method.card' })}</option>
								<option value='crypto'>{intl.formatMessage({ id: 'finance.method.crypto' })}</option>
								<option value='bank'>{intl.formatMessage({ id: 'finance.method.bank' })}</option>
							</select>
						</Field>
					</div>
					<Field label={T(`finance.details.${form.method}`)}>
						<input value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} maxLength={200} />
					</Field>
					<div className={styles.Actions}>
						<button className={styles.Btn} disabled={state.busy || !form.amount || form.details.length < 4}>
							{T('finance.request')}
						</button>
						{state.ok && <span className={styles.Success}>{T('finance.requested')}</span>}
						{state.error && <span className={styles.Error}>{errText(state.error)}</span>}
					</div>
					<span className={styles.Hint}>{T('finance.withdrawHint')}</span>
				</form>
			)}
		</Card>
	);
}

export default function Finances() {
	const { user, setUser } = useAuth();
	const tx = useLoad(() => cabinetApi.transactions(), []);
	const bal = (type) => user?.accounts?.find((a) => a.type === type)?.balance ?? 0;
	const cancel = async (id) => {
		const { balance } = await cabinetApi.cancelWithdrawal(id);
		setUser((u) => ({ ...u, accounts: u.accounts.map((a) => (a.type === 'real' ? { ...a, balance } : a)) }));
		tx.reload();
	};
	const list = tx.data?.transactions || [];
	return (
		<>
			<h1 className={styles.Title}>{T('menu.finances')}</h1>
			<div className={styles.Grid2}>
				<div className={styles.Stat}>
					<span>{T('trade.realAccount')}</span>
					<b className={styles.Green}>{fmtMoney(bal('real'))}</b>
				</div>
				<div className={styles.Stat}>
					<span>{T('trade.demoAccount')}</span>
					<b>{fmtMoney(bal('demo'))}</b>
				</div>
			</div>
			<div className={styles.Grid2}>
				<Card title={T('finance.deposit')}>
					<div className={styles.Form}>
						<p style={{ margin: 0 }}>{T('finance.depositText')}</p>
						<div>
							<Link to='/personal/support?topic=deposit' className={styles.Btn}>
								{T('finance.depositRequest')}
							</Link>
						</div>
					</div>
				</Card>
				<Withdraw onDone={tx.reload} />
			</div>
			<Card title={T('finance.history')}>
				{!list.length ? (
					<Empty>{tx.loading ? '…' : T('finance.empty')}</Empty>
				) : (
					<div className={styles.TableWrap}>
						<table className={styles.Table}>
							<thead>
								<tr>
									<th>{T('finance.date')}</th>
									<th>{T('finance.type')}</th>
									<th>{T('finance.comment')}</th>
									<th className={styles.Right}>{T('finance.amount')}</th>
									<th className={styles.Right}>{T('finance.status')}</th>
								</tr>
							</thead>
							<tbody>
								{list.map((t) => (
									<tr key={t.id}>
										<td className={styles.Nowrap}>
											{fmtDate(t.createdAt)}
											<div className={styles.Muted}>{fmtTime(t.createdAt)}</div>
										</td>
										<td>
											{T(`finance.kind.${t.kind}`)}
											{t.account === 'demo' && <div className={styles.Muted}>{T('trade.demoAccount')}</div>}
										</td>
										<td className={styles.Muted}>{t.note || t.details || '—'}</td>
										<td className={`${styles.Right} ${t.amount > 0 ? styles.Green : ''}`}>{fmtMoney(t.amount, { sign: true })}</td>
										<td className={styles.Right}>
											<Pill value={t.status} prefix='finance.st' />
											{t.status === 'pending' && t.kind === 'withdrawal' && (
												<div>
													<button type='button' className={`${styles.Btn} ${styles.BtnGhost} ${styles.BtnSmall}`} style={{ marginTop: 6 }} onClick={() => cancel(t.id)}>
														{T('common.cancel')}
													</button>
												</div>
											)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</Card>
		</>
	);
}

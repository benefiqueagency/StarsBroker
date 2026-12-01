import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { cabinetApi } from '../../api/client';
import { SUPPORT_EMAIL } from '../../constants';
import { fmtDate, fmtHM } from '../Trade/format';
import { Card, Empty, Field, Pill, T, useErrorText, useLoad } from './ui';
import styles from './Cabinet.module.scss';

export function Thread({ messages, staffLabel, userLabel }) {
	const end = useRef(null);
	useEffect(() => end.current?.scrollIntoView({ block: 'nearest' }), [messages.length]);
	return (
		<div className={styles.Thread}>
			{messages.map((m) => (
				<div key={m.id} className={`${styles.Msg} ${m.staff ? styles.MsgStaff : ''}`}>
					{m.body}
					<small>
						{m.staff ? staffLabel : userLabel} · {fmtDate(m.createdAt)} {fmtHM(m.createdAt)}
					</small>
				</div>
			))}
			<div ref={end} />
		</div>
	);
}

function NewTicket({ onCreated }) {
	const intl = useIntl();
	const errText = useErrorText();
	const topic = new URLSearchParams(useLocation().search).get('topic');
	const [form, setForm] = useState(() =>
		topic === 'deposit'
			? { subject: intl.formatMessage({ id: 'support.depositSubject' }), message: intl.formatMessage({ id: 'support.depositMessage' }) }
			: { subject: '', message: '' },
	);
	const [state, setState] = useState({});
	const submit = async (e) => {
		e.preventDefault();
		setState({ busy: true });
		try {
			const { ticket } = await cabinetApi.createTicket(form);
			setForm({ subject: '', message: '' });
			setState({});
			onCreated(ticket.id);
		} catch (err) {
			setState({ error: err });
		}
	};
	return (
		<Card title={T('support.new')}>
			<form className={styles.Form} onSubmit={submit}>
				<Field label={T('support.subject')}>
					<input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} maxLength={120} />
				</Field>
				<Field label={T('support.message')}>
					<textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} maxLength={5000} />
				</Field>
				<div className={styles.Actions}>
					<button className={styles.Btn} disabled={state.busy || form.subject.trim().length < 3 || form.message.trim().length < 5}>
						{T('support.send')}
					</button>
					{state.error && <span className={styles.Error}>{errText(state.error)}</span>}
				</div>
				<span className={styles.Hint}>{T('support.emailHint', { email: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> })}</span>
			</form>
		</Card>
	);
}

function TicketView({ id, onBack }) {
	const intl = useIntl();
	const errText = useErrorText();
	const t = useLoad(() => cabinetApi.ticket(id), [id]);
	const [reply, setReply] = useState('');
	const [error, setError] = useState(null);
	const send = async (e) => {
		e.preventDefault();
		setError(null);
		try {
			const { message } = await cabinetApi.replyTicket(id, reply);
			setReply('');
			t.setData((d) => ({ ...d, ticket: { ...d.ticket, status: 'open' }, messages: [...d.messages, message] }));
		} catch (err) {
			setError(err);
		}
	};
	const close = async () => {
		await cabinetApi.closeTicket(id);
		t.reload();
	};
	if (!t.data) return <Card>{t.error ? errText(t.error) : '…'}</Card>;
	const { ticket, messages } = t.data;
	return (
		<Card
			title={
				<>
					<button type='button' className={`${styles.Btn} ${styles.BtnGhost} ${styles.BtnSmall}`} onClick={onBack} aria-label='Back' style={{ marginRight: 10 }}>
						<ArrowLeftOutlined />
					</button>
					{ticket.subject}
				</>
			}
			actions={<Pill value={ticket.status} prefix='support.st' />}
		>
			<div className={styles.Form}>
				<Thread messages={messages} staffLabel={intl.formatMessage({ id: 'support.team' })} userLabel={intl.formatMessage({ id: 'support.you' })} />
				{ticket.status !== 'closed' ? (
					<form className={styles.Form} onSubmit={send}>
						<Field label={T('support.reply')}>
							<textarea value={reply} onChange={(e) => setReply(e.target.value)} maxLength={5000} style={{ minHeight: 80 }} />
						</Field>
						<div className={styles.Actions}>
							<button className={styles.Btn} disabled={!reply.trim()}>
								{T('support.send')}
							</button>
							<button type='button' className={`${styles.Btn} ${styles.BtnGhost}`} onClick={close}>
								{T('support.close')}
							</button>
							{error && <span className={styles.Error}>{errText(error)}</span>}
						</div>
					</form>
				) : (
					<span className={styles.Hint}>{T('support.closedHint')}</span>
				)}
			</div>
		</Card>
	);
}

export default function Support() {
	const list = useLoad(() => cabinetApi.tickets(), []);
	const [open, setOpen] = useState(null);
	const tickets = list.data?.tickets || [];
	return (
		<>
			<h1 className={styles.Title}>{T('menu.support')}</h1>
			<p className={styles.Lead}>{T('support.lead')}</p>
			{open ? (
				<TicketView
					id={open}
					onBack={() => {
						setOpen(null);
						list.reload();
					}}
				/>
			) : (
				<div className={styles.Grid2}>
					<NewTicket
						onCreated={(id) => {
							list.reload();
							setOpen(id);
						}}
					/>
					<Card title={T('support.mine')}>
						{!tickets.length ? (
							<Empty>{list.loading ? '…' : T('support.none')}</Empty>
						) : (
							<div className={styles.List}>
								{tickets.map((t) => (
									<button key={t.id} type='button' className={styles.TicketRow} onClick={() => setOpen(t.id)}>
										<span className={styles.TicketTop}>
											<b>{t.subject}</b>
											<Pill value={t.status} prefix='support.st' />
										</span>
										<span className={styles.TicketText}>{t.lastMessage}</span>
										<span className={styles.Muted} style={{ fontSize: 12 }}>
											#{t.id} · {fmtDate(t.updatedAt)} {fmtHM(t.updatedAt)}
										</span>
									</button>
								))}
							</div>
						)}
					</Card>
				</div>
			)}
		</>
	);
}

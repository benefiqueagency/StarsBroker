import { useState } from 'react';
import { useIntl } from 'react-intl';
import { CheckOutlined, FileImageOutlined, IdcardOutlined, LoadingOutlined, SmileOutlined, HomeOutlined } from '@ant-design/icons';
import { useAuth } from '../../auth/AuthProvider';
import { authApi, cabinetApi } from '../../api/client';
import { Avatar, Card, Field, T, useErrorText, useLoad } from './ui';
import styles from './Cabinet.module.scss';

const DOCS = [
	['id_front', IdcardOutlined, true],
	['id_back', IdcardOutlined, false],
	['selfie', SmileOutlined, true],
	['address', HomeOutlined, false],
];

function PersonalInfo() {
	const { user, setUser } = useAuth();
	const errText = useErrorText();
	const locked = ['pending', 'approved'].includes(user.kyc?.status);
	const [form, setForm] = useState({
		fullName: user.fullName || '',
		birthDate: user.birthDate || '',
		country: user.country || '',
		phone: user.phone || '',
	});
	const [state, setState] = useState({});
	const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
	const save = async (e) => {
		e.preventDefault();
		setState({ busy: true });
		try {
			const body = locked ? { phone: form.phone } : form;
			const { user: u } = await authApi.updateMe(body);
			setUser(u);
			setState({ ok: true });
		} catch (err) {
			setState({ error: err });
		}
	};
	return (
		<Card title={T('profile.personal')}>
			<form className={styles.Form} onSubmit={save}>
				<div className={styles.Fields}>
					<Field label={T('profile.fullName')}>
						<input value={form.fullName} onChange={set('fullName')} disabled={locked} maxLength={120} autoComplete='name' />
					</Field>
					<Field label={T('profile.birthDate')}>
						<input type='date' value={form.birthDate} onChange={set('birthDate')} disabled={locked} />
					</Field>
					<Field label={T('profile.country')}>
						<input value={form.country} onChange={set('country')} disabled={locked} maxLength={60} autoComplete='country-name' />
					</Field>
					<Field label={T('profile.phone')}>
						<input value={form.phone} onChange={set('phone')} maxLength={24} inputMode='tel' autoComplete='tel' placeholder='+1 555 000 0000' />
					</Field>
					<Field label='Email'>
						<input value={user.email} disabled />
					</Field>
					<Field label={T('profile.username')}>
						<input value={user.username} disabled />
					</Field>
				</div>
				{locked && <div className={styles.Hint}>{T('profile.lockedHint')}</div>}
				<div className={styles.Actions}>
					<button className={styles.Btn} disabled={state.busy}>
						{T('profile.save')}
					</button>
					{state.ok && <span className={styles.Success}>{T('profile.saved')}</span>}
					{state.error && <span className={styles.Error}>{errText(state.error)}</span>}
				</div>
			</form>
		</Card>
	);
}

function AvatarCard() {
	const { user, setUser } = useAuth();
	const errText = useErrorText();
	const [state, setState] = useState({});
	const pick = async (e) => {
		const file = e.target.files?.[0];
		e.target.value = '';
		if (!file) return;
		setState({ busy: true });
		try {
			const { user: u } = await cabinetApi.uploadAvatar(file);
			setUser(u);
			setState({});
		} catch (err) {
			setState({ error: err });
		}
	};
	const remove = async () => {
		const { user: u } = await cabinetApi.removeAvatar();
		setUser(u);
	};
	return (
		<Card title={T('profile.photo')}>
			<div className={styles.AvatarRow}>
				<Avatar src={user.avatarUrl} />
				<div className={styles.Form}>
					<div className={styles.Actions}>
						<span className={`${styles.Btn} ${styles.BtnGhost} ${styles.FileBtn}`}>
							{state.busy ? <LoadingOutlined /> : null}
							{T('profile.upload')}
							<input type='file' accept='image/jpeg,image/png,image/webp' onChange={pick} />
						</span>
						{user.avatarUrl && (
							<button type='button' className={`${styles.Btn} ${styles.BtnGhost}`} onClick={remove}>
								{T('profile.remove')}
							</button>
						)}
					</div>
					<span className={styles.Hint}>{T('profile.photoHint')}</span>
					{state.error && <span className={styles.Error}>{errText(state.error)}</span>}
				</div>
			</div>
		</Card>
	);
}

function Verification() {
	const { user, setUser } = useAuth();
	const errText = useErrorText();
	const kyc = useLoad(() => cabinetApi.kyc(), []);
	const [busy, setBusy] = useState(null);
	const [error, setError] = useState(null);
	const status = user.kyc?.status || 'none';
	const locked = ['pending', 'approved'].includes(status);
	const have = new Set((kyc.data?.documents || []).map((d) => d.kind));
	const ready = ['id_front', 'selfie'].every((k) => have.has(k));

	const upload = (kind) => async (e) => {
		const file = e.target.files?.[0];
		e.target.value = '';
		if (!file) return;
		setBusy(kind);
		setError(null);
		try {
			await cabinetApi.uploadKyc(kind, file);
			await kyc.reload();
		} catch (err) {
			setError(err);
		} finally {
			setBusy(null);
		}
	};
	const submit = async () => {
		setError(null);
		setBusy('submit');
		try {
			const { user: u } = await cabinetApi.submitKyc();
			setUser(u);
		} catch (err) {
			setError(err);
		} finally {
			setBusy(null);
		}
	};

	return (
		<Card title={T('kyc.title')}>
			<div className={styles.Form}>
				{status === 'approved' && <div className={`${styles.Notice} ${styles.NoticeGreen}`}>{T('kyc.approved')}</div>}
				{status === 'pending' && <div className={styles.Notice}>{T('kyc.pending')}</div>}
				{status === 'rejected' && (
					<div className={`${styles.Notice} ${styles.NoticeRed}`}>
						{T('kyc.rejected')} {user.kyc?.note}
					</div>
				)}
				{status === 'none' && <p style={{ margin: 0 }}>{T('kyc.intro')}</p>}
				<div className={styles.Steps}>
					{DOCS.map(([kind, Icon, required]) => {
						const done = have.has(kind);
						return (
							<label key={kind} className={`${styles.Doc} ${done ? styles.DocDone : ''} ${locked ? styles.DocLocked : ''}`}>
								<span className={`${styles.DocIcon} ${done ? styles.DocIconDone : ''}`}>
									{busy === kind ? <LoadingOutlined /> : done ? <CheckOutlined /> : <Icon />}
								</span>
								<span>
									<b>{T(`kyc.doc.${kind}`)}</b>
									<span>{done ? T('kyc.uploaded') : required ? T('kyc.required') : T('kyc.optional')}</span>
								</span>
								{!locked && <input type='file' accept='image/jpeg,image/png,image/webp,application/pdf' onChange={upload(kind)} />}
							</label>
						);
					})}
				</div>
				{!locked && (
					<div className={styles.Actions}>
						<button type='button' className={styles.Btn} disabled={!ready || busy === 'submit'} onClick={submit}>
							<FileImageOutlined />
							{T('kyc.submit')}
						</button>
						<span className={styles.Hint}>{T('kyc.hint')}</span>
					</div>
				)}
				{error && <span className={styles.Error}>{errText(error)}</span>}
			</div>
		</Card>
	);
}

function Password() {
	const errText = useErrorText();
	const intl = useIntl();
	const [form, setForm] = useState({ current: '', next: '' });
	const [state, setState] = useState({});
	const save = async (e) => {
		e.preventDefault();
		if (form.next.length < 8) return setState({ error: 'validation_error' });
		setState({ busy: true });
		try {
			await authApi.changePassword(form.current, form.next);
			setForm({ current: '', next: '' });
			setState({ ok: true });
		} catch (err) {
			setState({ error: err });
		}
	};
	return (
		<Card title={T('profile.password')}>
			<form className={styles.Form} onSubmit={save}>
				<Field label={T('profile.currentPassword')}>
					<input type='password' value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })} autoComplete='current-password' />
				</Field>
				<Field label={T('profile.newPassword')}>
					<input
						type='password'
						value={form.next}
						onChange={(e) => setForm({ ...form, next: e.target.value })}
						autoComplete='new-password'
						placeholder={intl.formatMessage({ id: 'profile.passwordHint' })}
					/>
				</Field>
				<div className={styles.Actions}>
					<button className={styles.Btn} disabled={state.busy || !form.current || !form.next}>
						{T('profile.changePassword')}
					</button>
					{state.ok && <span className={styles.Success}>{T('profile.passwordChanged')}</span>}
					{state.error && <span className={styles.Error}>{errText(state.error)}</span>}
				</div>
			</form>
		</Card>
	);
}

export default function Profile() {
	const { user } = useAuth();
	if (!user) return null;
	return (
		<>
			<h1 className={styles.Title}>{T('menu.profile')}</h1>
			<PersonalInfo />
			<Verification />
			<div className={styles.Grid2}>
				<AvatarCard />
				<Password />
			</div>
		</>
	);
}

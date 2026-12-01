import React, { useEffect, useState } from 'react';
import { Button, Checkbox, Form, Input, Modal } from 'antd';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { authApi } from '../../api/client';
import { useAuth } from '../../auth/AuthProvider';
import { IntlContext } from '../../config/intlContext';
import { AvatarIcon, EmailIcon, LoginIcon, PasswordIcon, RegistrationIcon, SuccessIcon } from '../../assets/icons';
import styles from './index.module.scss';

export const AUTH_PATHS = ['/login', '/register', '/forgot-password', '/reset-password', '/verify-email'];

const T = (id, values) => <FormattedMessage id={id} values={values} />;

function ErrorText({ error }) {
	if (!error) return null;
	return <div className={styles.Error}>{T(`error.${error}`)}</div>;
}

const errorCode = (err) => (err && err.code) || 'server_error';

function LoginForm({ onDone }) {
	const { login } = useAuth();
	const [error, setError] = useState(null);
	const [busy, setBusy] = useState(false);
	const intl = useIntl();

	const onFinish = async (values) => {
		setBusy(true);
		setError(null);
		try {
			await login({ email: values.email, password: values.password, remember: Boolean(values.remember) });
			onDone();
		} catch (err) {
			setError(errorCode(err));
			setBusy(false);
		}
	};

	return (
		<Form layout='vertical' className={styles.Form} onFinish={onFinish} requiredMark={false} initialValues={{ remember: true }}>
			<Form.Item
				label={T('login.email')}
				name='email'
				className={styles.Label}
				rules={[{ required: true, type: 'email', message: intl.formatMessage({ id: 'validation.email' }) }]}
			>
				<Input prefix={<EmailIcon />} className={styles.Input} autoComplete='email' inputMode='email' />
			</Form.Item>
			<Form.Item
				label={T('login.password')}
				name='password'
				className={styles.Label}
				rules={[{ required: true, message: intl.formatMessage({ id: 'validation.required' }) }]}
			>
				<Input.Password prefix={<PasswordIcon />} className={styles.Input} autoComplete='current-password' />
			</Form.Item>
			<div className={styles.Row}>
				<Form.Item name='remember' valuePropName='checked' noStyle>
					<Checkbox className={styles.Checkbox}>{T('login.rememberMe')}</Checkbox>
				</Form.Item>
				<Link to='/forgot-password' className={styles.DottedLink}>
					{T('login.forgotPassword')}
				</Link>
			</div>
			<ErrorText error={error} />
			<div className={styles.Actions}>
				<Button type='primary' htmlType='submit' loading={busy} className={styles.Submit}>
					{T('login.button')}
				</Button>
			</div>
		</Form>
	);
}

function RegisterForm({ onRegistered }) {
	const { register } = useAuth();
	const { locale } = React.useContext(IntlContext);
	const [error, setError] = useState(null);
	const [busy, setBusy] = useState(false);
	const intl = useIntl();
	const [form] = Form.useForm();

	const onFinish = async (values) => {
		setBusy(true);
		setError(null);
		try {
			await register({
				username: values.username.trim(),
				email: values.email.trim(),
				password: values.password,
				lang: locale,
				acceptTerms: true,
				remember: true,
			});
			onRegistered(values.email.trim());
		} catch (err) {
			const code = errorCode(err);
			if (code === 'email_taken') form.setFields([{ name: 'email', errors: [intl.formatMessage({ id: 'error.email_taken' })] }]);
			else if (code === 'username_taken')
				form.setFields([{ name: 'username', errors: [intl.formatMessage({ id: 'error.username_taken' })] }]);
			else setError(code);
			setBusy(false);
		}
	};

	const legal = (path, id) => (
		<a href={path} target='_blank' rel='noreferrer' className={styles.LegalLink}>
			{T(id)}
		</a>
	);

	return (
		<Form form={form} layout='vertical' className={styles.Form} onFinish={onFinish} requiredMark={false}>
			<Form.Item
				label={T('registration.nick')}
				name='username'
				className={styles.Label}
				rules={[
					{ required: true, message: intl.formatMessage({ id: 'validation.required' }) },
					{ pattern: /^[A-Za-z0-9_]{3,20}$/, message: intl.formatMessage({ id: 'validation.username' }) },
				]}
			>
				<Input prefix={<AvatarIcon />} className={styles.Input} autoComplete='username' maxLength={20} />
			</Form.Item>
			<Form.Item
				label={T('registration.email')}
				name='email'
				className={styles.Label}
				rules={[{ required: true, type: 'email', message: intl.formatMessage({ id: 'validation.email' }) }]}
			>
				<Input prefix={<EmailIcon />} className={styles.Input} autoComplete='email' inputMode='email' />
			</Form.Item>
			<Form.Item
				label={T('registration.password')}
				name='password'
				className={styles.Label}
				rules={[
					{ required: true, message: intl.formatMessage({ id: 'validation.required' }) },
					{ min: 8, message: intl.formatMessage({ id: 'validation.passwordLength' }) },
				]}
			>
				<Input.Password prefix={<PasswordIcon />} className={styles.Input} autoComplete='new-password' />
			</Form.Item>
			<Form.Item
				name='terms'
				valuePropName='checked'
				rules={[
					{
						validator: (_, v) =>
							v ? Promise.resolve() : Promise.reject(new Error(intl.formatMessage({ id: 'registration.terms' }))),
					},
				]}
			>
				<Checkbox className={`${styles.Checkbox} ${styles.Terms}`}>
					{T('registration.termText', {
						terms: legal('/legal/terms', 'legal.terms.link'),
						privacy: legal('/legal/privacy', 'legal.privacy.link'),
						risk: legal('/legal/risk', 'legal.risk.link'),
					})}
				</Checkbox>
			</Form.Item>
			<ErrorText error={error} />
			<div className={styles.Actions}>
				<Button type='primary' htmlType='submit' loading={busy} className={styles.Submit}>
					{T('registration.button')}
				</Button>
			</div>
		</Form>
	);
}

function ForgotForm({ onSent }) {
	const [error, setError] = useState(null);
	const [busy, setBusy] = useState(false);
	const intl = useIntl();

	const onFinish = async ({ email }) => {
		setBusy(true);
		setError(null);
		try {
			await authApi.forgotPassword(email.trim());
			onSent(email.trim());
		} catch (err) {
			setError(errorCode(err));
			setBusy(false);
		}
	};

	return (
		<Form layout='vertical' className={styles.Form} onFinish={onFinish} requiredMark={false}>
			<h2 className={styles.Title}>{T('forgot.title')}</h2>
			<p className={styles.Text}>{T('forgot.text')}</p>
			<Form.Item
				label={T('login.email')}
				name='email'
				className={styles.Label}
				rules={[{ required: true, type: 'email', message: intl.formatMessage({ id: 'validation.email' }) }]}
			>
				<Input prefix={<EmailIcon />} className={styles.Input} autoComplete='email' inputMode='email' />
			</Form.Item>
			<ErrorText error={error} />
			<div className={styles.Actions}>
				<Button type='primary' htmlType='submit' loading={busy} className={styles.Submit}>
					{T('forgot.button')}
				</Button>
			</div>
			<div className={styles.Center}>
				<Link to='/login' className={styles.DottedLink}>
					{T('forgot.back')}
				</Link>
			</div>
		</Form>
	);
}

function ResetForm({ token, onDone }) {
	const [error, setError] = useState(null);
	const [busy, setBusy] = useState(false);
	const intl = useIntl();

	const onFinish = async ({ password }) => {
		setBusy(true);
		setError(null);
		try {
			await authApi.resetPassword(token, password);
			onDone();
		} catch (err) {
			setError(errorCode(err));
			setBusy(false);
		}
	};

	if (!token) return <Message icon={false} title={T('error.invalid_token')} />;

	return (
		<Form layout='vertical' className={styles.Form} onFinish={onFinish} requiredMark={false}>
			<h2 className={styles.Title}>{T('reset.title')}</h2>
			<Form.Item
				label={T('reset.newPassword')}
				name='password'
				className={styles.Label}
				rules={[
					{ required: true, message: intl.formatMessage({ id: 'validation.required' }) },
					{ min: 8, message: intl.formatMessage({ id: 'validation.passwordLength' }) },
				]}
			>
				<Input.Password prefix={<PasswordIcon />} className={styles.Input} autoComplete='new-password' />
			</Form.Item>
			<Form.Item
				label={T('reset.confirmPassword')}
				name='confirm'
				dependencies={['password']}
				className={styles.Label}
				rules={[
					{ required: true, message: intl.formatMessage({ id: 'validation.required' }) },
					({ getFieldValue }) => ({
						validator: (_, v) =>
							!v || v === getFieldValue('password')
								? Promise.resolve()
								: Promise.reject(new Error(intl.formatMessage({ id: 'validation.passwordMatch' }))),
					}),
				]}
			>
				<Input.Password prefix={<PasswordIcon />} className={styles.Input} autoComplete='new-password' />
			</Form.Item>
			<ErrorText error={error} />
			<div className={styles.Actions}>
				<Button type='primary' htmlType='submit' loading={busy} className={styles.Submit}>
					{T('reset.button')}
				</Button>
			</div>
		</Form>
	);
}

function VerifyEmail({ token }) {
	const { refresh } = useAuth();
	const [state, setState] = useState(token ? 'loading' : 'error');

	useEffect(() => {
		if (!token) return;
		let cancelled = false;
		authApi
			.verifyEmail(token)
			.then(() => {
				if (!cancelled) setState('ok');
				refresh();
			})
			.catch(() => !cancelled && setState('error'));
		return () => {
			cancelled = true;
		};
	}, [token, refresh]);

	if (state === 'loading') return <Message icon={false} title={T('verify.loading')} />;
	if (state === 'error') return <Message icon={false} title={T('error.invalid_token')} text={T('verify.errorText')} />;
	return <Message title={T('verify.done')} text={T('verify.doneText')} action={{ to: '/personal', label: T('verify.cta') }} />;
}

function Message({ icon = true, title, text, action }) {
	return (
		<div className={styles.Message}>
			{icon && <SuccessIcon />}
			<h2 className={styles.Title}>{title}</h2>
			{text && <p className={styles.Text}>{text}</p>}
			{action && (
				<Link to={action.to} className={styles.SubmitLink}>
					{action.label}
				</Link>
			)}
		</div>
	);
}

function Tabs({ active }) {
	const { state } = useLocation();
	return (
		<div className={styles.Tabs}>
			<Link to={{ pathname: '/login', state }} replace className={`${styles.Tab} ${active === '/login' ? styles.Active : ''}`}>
				<LoginIcon /> {T('app.login')}
			</Link>
			<Link to={{ pathname: '/register', state }} replace className={`${styles.Tab} ${active === '/register' ? styles.Active : ''}`}>
				<RegistrationIcon /> {T('app.registration')}
			</Link>
		</div>
	);
}

// Sign in, sign up and password screens. Each one has its own address (/login, /register, ...)
// and opens as a modal over the page underneath.
export default function AuthModal() {
	const location = useLocation();
	const history = useHistory();
	const path = location.pathname.replace(/\/$/, '');
	const params = new URLSearchParams(location.search);
	const token = params.get('token');
	const next = params.get('next');
	const [done, setDone] = useState(null);

	useEffect(() => setDone(null), [path]);

	if (!AUTH_PATHS.includes(path)) return null;

	const background = location.state?.background;
	const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : null;
	const close = () => history.push(background || '/');
	const goNext = () => history.push(safeNext || (background && background.pathname !== '/' ? background : '/personal'));

	let content;
	if (done?.kind === 'registered') {
		content = (
			<Message
				title={T('registration.success')}
				text={T('registration.successText', { email: <b className={styles.Green}>{done.email}</b> })}
				action={{ to: '/personal', label: T('verify.cta') }}
			/>
		);
	} else if (done?.kind === 'forgotSent') {
		content = <Message title={T('forgot.sent')} text={T('forgot.sentText', { email: <b className={styles.Green}>{done.email}</b> })} />;
	} else if (done?.kind === 'reset') {
		content = <Message title={T('reset.done')} text={T('reset.doneText')} action={{ to: '/login', label: T('login.button') }} />;
	} else if (path === '/login') {
		content = (
			<>
				<Tabs active={path} />
				<LoginForm onDone={goNext} />
			</>
		);
	} else if (path === '/register') {
		content = (
			<>
				<Tabs active={path} />
				<RegisterForm onRegistered={(email) => setDone({ kind: 'registered', email })} />
			</>
		);
	} else if (path === '/forgot-password') {
		content = <ForgotForm onSent={(email) => setDone({ kind: 'forgotSent', email })} />;
	} else if (path === '/reset-password') {
		content = <ResetForm token={token} onDone={() => setDone({ kind: 'reset' })} />;
	} else {
		content = <VerifyEmail token={token} />;
	}

	return (
		<Modal visible width={420} footer={null} onCancel={close} className={styles.Modal} destroyOnClose centered>
			{content}
		</Modal>
	);
}

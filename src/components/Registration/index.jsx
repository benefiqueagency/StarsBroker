import React, { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { Button, Modal, Checkbox, Form, Input } from 'antd';
import ReCAPTCHA from 'react-google-recaptcha';
import IntlMessages from '../../utils/intlMessages';
import { API_KEYS } from '../../constants';
import { Spin } from 'antd';
import {
	AvatarIcon,
	PasswordIcon,
	EmailIcon,
	SuccessIcon,
} from '../../assets/icons';
import styles from './index.module.scss';
import { gql } from '@apollo/client';
import AgreeBoxModal from '../AgreeBoxModal';

const REGISTER_USER = gql`
	mutation CreateUser(
		$username: String!
		$email: String!
		$password: String!
		$lang: String!
		$refer: Int
	) {
		createUser(
			user: {
				username: $username
				email: $email
				password: $password
				lang: $lang
				refer: $refer
			}
		) {
			id
			hash
		}
	}
`;

const CHECK_USERNAME = gql`
	query checkUserByUsername($username: String!) {
		checkUserByUsername(username: $username) {
			result
		}
	}
`;

const CHECK_EMAIL = gql`
	query checkUserByEmail($email: String!) {
		checkUserByEmail(email: $email) {
			id
			hash
		}
	}
`;

const Registration = () => {
	const [createUser] = useMutation(REGISTER_USER);
	const [showModal, setShoModal] = useState({ isOpen: false, title: '' });
	const [showSuccessModal, setShowSuccessModal] = useState(false);
	const [email, setEmail] = useState('');
	const [emailPopup, setEmailPopup] = useState('');
	const [pass, setPass] = useState('');
	const [userName, setUserName] = useState('');
	const [captcha, setCaptcha] = useState('');
	const [isUniqueUsername, setUniqueUsername] = useState(false);
	const [isUniqueEmail, setUniqueEmail] = useState(false);
	const [isChecked, setChecked] = useState(false);
	const [inProgress, setInProgress] = useState(false);

	const queryMultiple = () => {
		// eslint-disable-next-line react-hooks/rules-of-hooks
		const res1 = useQuery(CHECK_USERNAME, {
			variables: { username: userName },
		});
		// eslint-disable-next-line react-hooks/rules-of-hooks
		const res2 = useQuery(CHECK_EMAIL, {
			variables: { email: email },
		});
		return [res1, res2];
	};

	const [
		{ loading: userLoading, error: userError, data: userData },
		{ loading: emailLoading, error: emailError, data: emailData },
	] = queryMultiple();

	const onChangeUsername = (e) => {
		const value = e.target.value;
		setUserName(value);
		setPass('');
		if (value !== '') {
			if (userData && userData.checkUserByUsername.result) {
			} else {
				setUniqueUsername(false);
			}
		}
	};

	const onChangePassword = (e) => {
		const value = e.target.value;
		setPass(value);
	};

	const onChangeCheckbox = (e) => {
		const check = e.target.checked;
		setChecked(check);
	};

	useEffect(() => {
		if (userName !== '') {
			if (userData && userData.checkUserByUsername.result) {
				setUniqueUsername(true);
			} else {
				setUniqueUsername(false);
			}
		}

		if (email !== '') {
			if (emailData && emailData.checkUserByEmail.length === 0) {
				setUniqueEmail(false);
			} else {
				setUniqueEmail(true);
			}
		}
	});

	const onChangeEmail = (e) => {
		const emailValue = e.target.value;
		const validateEmail = (value) => {
			const isEmail = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
			return isEmail.test(value);
		};
		setEmail(emailValue);
		setEmailPopup(emailValue);
		const condition =
			validateEmail(emailValue) &&
			emailData &&
			emailData.checkUserByEmail.length === 0;
		if (condition) {
			if (emailData && emailData.checkUserByEmail.length === 0) {
			} else {
				setUniqueEmail(true);
			}
		}
	};

	const onFinish = (values) => {
		const username = userName;
		const password = pass;
		const lang = window.navigator.language;
		const referral = localStorage.getItem('ref');
		const refer = Number(referral !== '' ? referral : '');
		setInProgress(true);
		createUser({ variables: { username, email, password, lang, refer } })
			.then((r) => {
				setChecked(false);
				setEmail('');
				setPass('');
				setUserName('');
				setCaptcha('');
				setShowSuccessModal(true);
				setInProgress(false);
			})
			.catch((err) => {
				console.log('err', err);
			})
			.finally(() => {
				localStorage.removeItem('ref');
			});
	};

	const onCancel = () => {
		setShoModal({
			isOpen: false,
			title: '',
		});
	};

	const onChange = (value) => {
		console.log('Captcha value:', value);
		if (value !== '') {
			setCaptcha(value);
		}
	};

	return (
		<Form style={{ padding: '20px', paddingBottom: 12 }} onFinish={onFinish}>
			<Form.Item
				label={<IntlMessages id='registration.nick' />}
				name='nickname'
				labelCol={{ span: 24 }}
				className={`${styles.regLabel} ${
					isUniqueUsername ? 'ant-form-item-has-error' : ''
				}`}
				rules={[
					{
						required: false,
						message: <IntlMessages id='registration.username' />,
					},
				]}
			>
				<Input
					prefix={<AvatarIcon />}
					className={styles.regInput}
					value={userName}
					onChange={onChangeUsername}
				/>
				{isUniqueUsername && (
					<div className='ant-form-item-explain'>
						<div style={{ color: '#FF8080' }}>Никнейм не уникален</div>
					</div>
				)}
			</Form.Item>
			<Form.Item
				label={<IntlMessages id='registration.email' />}
				name='email'
				labelCol={{ span: 24 }}
				className={`${styles.regLabel} ${
					isUniqueEmail ? 'ant-form-item-has-error' : ''
				}`}
				rules={[
					{
						required: false,
						type: 'email',
						message: <IntlMessages id='login.requiredEmail' />,
					},
				]}
			>
				<Input
					prefix={<EmailIcon />}
					className={styles.regInput}
					value={email}
					onChange={onChangeEmail}
				/>
				{isUniqueEmail && (
					<div className='ant-form-item-explain'>
						<div style={{ color: '#FF8080' }}>E-mail не уникален</div>
					</div>
				)}
			</Form.Item>
			<Form.Item
				label={<IntlMessages id='registration.password' />}
				// name='password'
				labelCol={{ span: 24 }}
				className={styles.regLabel}
				rules={[
					{
						required: true,
						message: <IntlMessages id='login.requiredPassword' />,
					},
				]}
			>
				<Input.Password
					prefix={<PasswordIcon />}
					className={styles.regInput}
					value={pass}
					onChange={onChangePassword}
				/>
			</Form.Item>
			<Form.Item
				name='terms'
				valuePropName='checked'
				className={styles.regLabel}
				rules={[
					{
						required: true,
						message: <IntlMessages id='registration.terms' />,
					},
				]}
			>
				<div style={{ width: 350, display: 'flex' }}>
					<Checkbox
						className={styles.regCheckbox}
						checked={isChecked}
						onChange={onChangeCheckbox}
					></Checkbox>
					<div
						style={{
							color: '#767a88',
							fontWeight: 'bold',
							fontSize: 12,
							marginLeft: 8,
						}}
					>
						Я соглашаюсь с{' '}
						<span
							style={{
								color: '#fff',
								borderBottom: '1px dotted',
							}}
						>
							<span
								onClick={() =>
									setShoModal({ isOpen: true, title: 'Договором оферты' })
								}
							>
								Договором оферты
							</span>
							,{' '}
							<span
								onClick={() =>
									setShoModal({
										isOpen: true,
										title: 'Политикой конфиденциальности',
									})
								}
							>
								Политикой конфиденциальности
							</span>
						</span>{' '}
						и{' '}
						<span
							style={{
								color: '#fff',
								borderBottom: '1px dotted',
							}}
							onClick={() =>
								setShoModal({ isOpen: true, title: 'Предупреждением о риске' })
							}
						>
							Предупреждением о риске
						</span>
					</div>
				</div>
			</Form.Item>
			<Form.Item name='reCaptcha'>
				<div style={{ display: 'flex', justifyContent: 'center' }}>
					<ReCAPTCHA
						sitekey={API_KEYS.GOOGLE_CAPTCHA_KEY}
						onChange={onChange}
					/>
				</div>
			</Form.Item>
			<Form.Item>
				<div style={{ textAlign: 'center', marginBottom: 28, marginTop: -4 }}>
					<Button
						type='primary'
						htmlType='submit'
						className={styles.RegistrationButton}
						disabled={
							isUniqueUsername ||
							userName === '' ||
							pass === '' ||
							isUniqueEmail ||
							email === '' ||
							/* captcha === '' || */
							!isChecked
						}
					>
						{inProgress ? (
							<Spin style={{ marginTop: 5 }} />
						) : (
							<IntlMessages id='registration.button' />
						)}
					</Button>
				</div>
			</Form.Item>
			{showModal.isOpen && (
				<AgreeBoxModal
					showModal={showModal.isOpen}
					onCancel={onCancel}
					title={showModal.title}
				/>
			)}
			{showSuccessModal && (
				<Modal
					width={825}
					visible={showSuccessModal}
					onCancel={() => setShowSuccessModal(false)}
					footer={null}
					className={styles.Modal}
					bodyStyle={{
						borderRadius: 5,
						paddingBottom: 0,
					}}
				>
					<div
						style={{
							display: 'flex',
							alignItems: 'center',
							flexDirection: 'column',
							justifyContent: 'center',
							height: 480,
						}}
					>
						<div>
							<SuccessIcon />
						</div>
						<div style={{ fontFamily: 'GilroyBold', fontSize: 22 }}>
							Регистрация прошла успешно!
						</div>
						<div
							style={{
								textAlign: 'center',
								width: 424,
								color: 'rgb(238, 238, 238, 0.7)',
							}}
						>
							на ваш e-mail{' '}
							<span style={{ color: '#83F6B1' }}>{emailPopup}</span> было
							отправлено письмо с подтверждением и другой текст, который
							следовало бы написать
						</div>
					</div>
				</Modal>
			)}
		</Form>
	);
};

export default Registration;

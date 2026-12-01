import React, { useEffect, useState } from 'react';
import { Button, Checkbox, Spin, Form, Input } from 'antd';
import ReCAPTCHA from 'react-google-recaptcha';
import IntlMessages from '../../utils/intlMessages';
import { API_KEYS } from '../../constants';
import { EmailIcon, PasswordIcon } from '../../assets/icons';
import styles from './index.module.scss';
import ForgotPassword from '../ForgotPassword';
import { gql } from '@apollo/client';
import { useLazyQuery } from '@apollo/client';
import { useHistory } from 'react-router-dom';

const GET_USER_INFO = gql`
	query($email: String!, $password: String!) {
		getUserInfoByEmailAndPass(email: $email, password: $password) {
			id
			hash
		}
	}
`;

const GENERATE_TOKEN = gql`
	query generateSessionToken($id: Int!, $hash: String!) {
		generateSessionToken(id: $id, hash: $hash) {
			token
		}
	}
`;

const Login = () => {
	const [component, setComponent] = useState('Login');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [passwordSend, setPasswordSend] = useState('');
	const [id, setId] = useState('');
	const [hash, setHash] = useState('');
	const [captcha, setCaptcha] = useState('');
	const [isChecked, setChecked] = useState(false);
	const [userData, setUserData] = useState(null);
	const [tokenData, setTokenData] = useState(null);
	const [inProgress, setInProgress] = useState(false);
	const history = useHistory();

	const [fetchUser] = useLazyQuery(GET_USER_INFO, {
		variables: { email: email, password: passwordSend },
		onCompleted: (data) => {
			setUserData(data);
			setInProgress(false);
		},
	});
	const [generateToken] = useLazyQuery(GENERATE_TOKEN, {
		variables: { id: id, hash: hash },
		onCompleted: (data) => {
			setTokenData(data);
		},
	});

	const onChangeCaptcha = (value) => {
		console.log('Captcha value:', value);
		if (value !== '') {
			setCaptcha(value);
		}
	};

	const onFinish = (values) => {
		setInProgress(true);
		setEmail(values.email);
		setPassword(values.password);
		setPasswordSend(password);
		fetchUser();
	};

	const onChangeEmail = (e) => {
		const emailValue = e.target.value;
		const validateEmail = (value) => {
			const isEmail = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
			return isEmail.test(value);
		};
		if (validateEmail(emailValue)) {
			setEmail(emailValue);
		}
	};

	const onChangePassword = (e) => {
		const value = e.target.value;
		setPassword(value);
	};

	const onChangeCheckbox = (e) => {
		const check = e.target.checked;
		setChecked(check);
	};

	useEffect(() => {
		if (userData && userData.getUserInfoByEmailAndPass.length > 0) {
			setId(userData.getUserInfoByEmailAndPass[0].id);
			setHash(userData.getUserInfoByEmailAndPass[0].hash);
			generateToken();
		}
		if (tokenData && tokenData.generateSessionToken.token) {
			localStorage.setItem('token', tokenData.generateSessionToken.token);
			if (isChecked) {
				localStorage.setItem('rememberMe', 'yes');
			}
			history.push({
				pathname: '/personal',
				state: { id: id, hash: hash },
			});
		}
	}, [userData, tokenData]);
	return (
		<Spin spinning={inProgress}>
			{component === 'Login' ? (
				<Form
					style={{ padding: '20px', paddingBottom: 12 }}
					onFinish={onFinish}
				>
					<Form.Item
						label={<IntlMessages id='login.email' />}
						name='email'
						labelCol={{ span: 24 }}
						className={styles.loginLabel}
						rules={[
							{
								required: true,
								type: 'email',
								message: <IntlMessages id='login.requiredEmail' />,
							},
						]}
					>
						<Input
							prefix={<EmailIcon />}
							className={styles.loginInput}
							onChange={onChangeEmail}
						/>
					</Form.Item>
					<Form.Item
						label={<IntlMessages id='login.password' />}
						name='password'
						labelCol={{ span: 24 }}
						style={{ marginTop: -14 }}
						className={styles.loginLabel}
						rules={[
							{
								required: true,
								message: <IntlMessages id='login.requiredPassword' />,
							},
						]}
					>
						<Input.Password
							prefix={<PasswordIcon />}
							className={styles.loginInput}
							onChange={onChangePassword}
						/>
					</Form.Item>
					<Form.Item>
						<span
							onClick={() => {
								setComponent('ForgotPassword');
							}}
							className={styles.ForgotPassword}
						>
							<IntlMessages id='login.forgotPassword' />
						</span>
					</Form.Item>
					<Form.Item name='remember' valuePropName='checked'>
						<Form.Item>
							<div style={{ textAlign: 'center', marginTop: -52 }}>
								<Checkbox
									className={styles.loginCheckbox}
									onChange={onChangeCheckbox}
								>
									<IntlMessages id='login.rememberMe' />
								</Checkbox>
							</div>
						</Form.Item>
					</Form.Item>
					<Form.Item name='reCaptcha'>
						<div
							style={{
								display: 'flex',
								justifyContent: 'center',
								marginTop: -89,
							}}
						>
							<ReCAPTCHA
								sitekey={API_KEYS.GOOGLE_CAPTCHA_KEY}
								onChange={onChangeCaptcha}
							/>
						</div>
					</Form.Item>
					<Form.Item>
						<div style={{ textAlign: 'center', marginTop: -41 }}>
							<Button
								type='primary'
								htmlType='submit'
								className={styles.LoginButton}
								disabled={captcha === '' || email === '' || password === ''}
							>
								<IntlMessages id='login.button' />
							</Button>
						</div>
					</Form.Item>
				</Form>
			) : (
				<ForgotPassword />
			)}
		</Spin>
	);
};

export default Login;

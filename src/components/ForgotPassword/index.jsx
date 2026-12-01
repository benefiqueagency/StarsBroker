import React, { useState } from 'react';
import { Button, Form, Input } from 'antd';
import styles from './index.module.scss';
import { EmailIcon } from '../../assets/icons';
import IntlMessages from '../../utils/intlMessages';
import Login from '../Login';
import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client';

const FORGOT_PASSWORD = gql`
	query($email: String!) {
		forgotPassword(email: $email) {
			result
		}
	}
`;

const ForgotPassword = () => {
	const [component, setComponent] = useState('ForgotPassword');
	const [email, setEmail] = useState('');
	const { loading, error, data } = useQuery(FORGOT_PASSWORD, {
		variables: { email: email },
	});

	const onFinish = (values) => {
		const email = values.email;
		setEmail(email);
	};

	if (!loading && email !== '') {
		return <div>Email has been send</div>;
	}

	return (
		<>
			{component === 'ForgotPassword' ? (
				<>
					<div
						style={{
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'center',
							textAlign: 'center',
							paddingTop: 22,
						}}
					>
						<span
							style={{ fontFamily: 'GilroyBold', fontSize: 18, color: '#fff' }}
						>
							Забыли пароль?
						</span>
						<span
							style={{ fontFamily: 'GilroyRegular', width: 285, color: '#eee' }}
						>
							Пожалуйста, введите адрес своего E-mail, на который вы получите
							ссылку на создание нового пароля.
						</span>
					</div>
					<Form style={{ padding: 20 }} onFinish={onFinish}>
						<Form.Item
							label={<IntlMessages id='login.email' />}
							name='email'
							labelCol={{ span: 24 }}
							className={styles.ForgotPasswordLabel}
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
								className={styles.ForgotPasswordInput}
							/>
						</Form.Item>
						<Form.Item>
							<div style={{ textAlign: 'center', marginTop: 12 }}>
								<Button
									type='primary'
									htmlType='submit'
									className={styles.ForgotPasswordButton}
								>
									Восстановить пароль
								</Button>
							</div>
						</Form.Item>
						<Form.Item>
							<div
								onClick={() => {
									setComponent('Login');
								}}
								className={styles.GoBack}
							>
								Вернуться к входу
							</div>
						</Form.Item>
					</Form>
				</>
			) : (
				<Login />
			)}
		</>
	);
};

export default ForgotPassword;

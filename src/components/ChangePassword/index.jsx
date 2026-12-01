import React, { useState } from 'react';
import { Button, Form, Input } from 'antd';
import styles from './index.module.scss';
import { PasswordIcon } from '../../assets/icons';
import { gql } from '@apollo/client';
import { useMutation } from '@apollo/client';

const UPDATE_PASSWORD = gql`
	mutation updateUserPass($newpasscode: String!, $newpass: String!) {
		updateUserPass(newpasscode: $newpasscode, newpass: $newpass) {
			user {
				id
				hash
				newpasscode
			}
			token
		}
	}
`;

const ChangePassword = () => {
	const [changePassword] = useMutation(UPDATE_PASSWORD);
	const [password, setPassword] = useState('');
	const [repeatPassword, setRepeatPassword] = useState('');

	const onChangePassword = (e) => {
		const value = e.target.value;
		setPassword(value);
	};

	const onChangeRepeatPassword = (e) => {
		const value = e.target.value;
		setRepeatPassword(value);
	};

	const onFinish = () => {
		const newpasscode = password;
		const newpass = repeatPassword;
		changePassword({ variables: { newpasscode, newpass } })
			.then((r) => {
				console.log('r', r);
			})
			.catch((err) => {
				console.log('err', err);
			});
	};

	return (
		<>
			<div
				style={{
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					textAlign: 'center',
					paddingTop: 22,
					fontFamily: 'GilroyBold',
				}}
			>
				Смена пароля
			</div>
			<Form style={{ padding: 20 }} onFinish={onFinish}>
				<Form.Item
					label='Новый пароль'
					name='password'
					labelCol={{ span: 24 }}
					className={styles.ChangePasswordLabel}
				>
					<Input.Password
						prefix={<PasswordIcon />}
						className={styles.ChangePasswordInput}
						onChange={onChangePassword}
					/>
				</Form.Item>
				<Form.Item
					label='Подтверждение пароля'
					name='repeatPassword'
					labelCol={{ span: 24 }}
					className={styles.ChangePasswordLabel}
				>
					<Input.Password
						prefix={<PasswordIcon />}
						className={styles.ChangePasswordInput}
						onChange={onChangeRepeatPassword}
					/>
				</Form.Item>
				<Form.Item>
					<div style={{ textAlign: 'center', marginTop: 12 }}>
						<Button
							type='primary'
							htmlType='submit'
							className={styles.ChangePasswordButton}
							disabled={password === '' || password !== repeatPassword}
						>
							Сохранить изменения
						</Button>
					</div>
				</Form.Item>
			</Form>
		</>
	);
};

export default ChangePassword;

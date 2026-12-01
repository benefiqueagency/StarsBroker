import React, { useState } from 'react';

import SeparatorRightSide from '../../assets/img/separator-rightside.png';
import {
	AvatarIcon,
	CalendarIcon,
	EmailIcon,
	InfoIcon,
	PhoneIcon,
} from '../../assets/icons';
import leftSideStyles from './index.module.scss';
import { Button, Form, Input } from 'antd';
import IntlMessages from '../../utils/intlMessages';

const LeftSide = () => {
	const [value, setValue] = useState('');
	return (
		<div>
			<div style={{ marginTop: 23 }}>
				<img src={SeparatorRightSide} alt='separator' style={{ width: 554 }} />
			</div>
			<div>
				<div
					className={leftSideStyles.VerifyBox}
					style={{
						marginTop: 13,
						padding: '11px 25px',
						margin: '14px 64px',
						display: 'flex',
						border: '1px solid #545E7B',
						alignItems: 'center',
						borderRadius: '5px',
						backgroundColor: 'rgba(84, 94, 123, 0.4)',
					}}
				>
					<div>
						<InfoIcon />
					</div>
					<div
						style={{
							lineHeight: '100%',
							marginLeft: 20,
							color: 'rgba(145, 172, 212, 0.7)',
						}}
					>
						<p>
							Для того чтобы Вы смогли вывести средства с платформы STARS
							Broker, необходимо пройти верификацию аккаунта. <br />
						</p>
						<div
							className={leftSideStyles.GreenDotted}
							style={{ marginTop: 4 }}
						>
							Перейти к верификации
						</div>
					</div>
				</div>
				<Form style={{ padding: '14px 64px' }}>
					<Form.Item
						label={<IntlMessages id='login.email' />}
						name='email'
						labelCol={{ span: 24 }}
						className={leftSideStyles.LeftSideLabel}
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
							className={leftSideStyles.LeftSideInput}
							style={{ background: 'transparent' }}
							disabled
						/>
					</Form.Item>
					<Form.Item
						label='Телефон'
						name='email'
						labelCol={{ span: 24 }}
						className={leftSideStyles.LeftSideLabel}
						rules={[
							{
								required: true,
								type: 'email',
								message: <IntlMessages id='login.requiredEmail' />,
							},
						]}
					>
						<Input
							prefix={<PhoneIcon />}
							className={leftSideStyles.LeftSideInput}
							style={{ background: 'transparent' }}
							disabled
						/>
					</Form.Item>
					<Form.Item
						label='Имя'
						name='email'
						labelCol={{ span: 24 }}
						className={leftSideStyles.LeftSideLabel}
						rules={[
							{
								required: true,
								type: 'email',
								message: <IntlMessages id='login.requiredEmail' />,
							},
						]}
					>
						<Input
							prefix={<AvatarIcon />}
							className={leftSideStyles.LeftSideInput}
							disabled
						/>
					</Form.Item>
					<Form.Item
						label='Фамилия'
						name='email'
						labelCol={{ span: 24 }}
						className={leftSideStyles.LeftSideLabel}
						rules={[
							{
								required: true,
								type: 'email',
								message: <IntlMessages id='login.requiredEmail' />,
							},
						]}
					>
						<Input
							prefix={<AvatarIcon />}
							className={leftSideStyles.LeftSideInput}
							disabled
						/>
					</Form.Item>
					<Form.Item
						label='Дата рождения'
						name='email'
						labelCol={{ span: 24 }}
						className={leftSideStyles.LeftSideLabel}
						rules={[
							{
								required: true,
								type: 'email',
								message: <IntlMessages id='login.requiredEmail' />,
							},
						]}
					>
						<Input
							prefix={<CalendarIcon />}
							className={leftSideStyles.LeftSideInput}
							disabled
						/>
					</Form.Item>
					<Form.Item>
						<div style={{ textAlign: 'center', marginTop: 28 }}>
							<Button
								type='primary'
								htmlType='submit'
								className={leftSideStyles.Save}
								disabled
							>
								Сохранить изменения
							</Button>
						</div>
					</Form.Item>
				</Form>
			</div>
		</div>
	);
};

export default LeftSide;

import React from 'react';
import Timer from 'react-compound-timer';
import { Modal, Button } from 'antd';
import { ModalCloseIcon, TimerIcon, TriangleIcon } from '../../assets/icons';

import style from './index.module.scss';
import './index.scss';

const formatTime = (value) => (value < 10 ? `0${value}` : value);

const ModalIncreaseDeposit = ({
	header, // string
	description, // string
	timer, // time in milliseconds
	timerTitle, // string
	href, // href for button
	show, // bool for open/close modal
	close, // function for close
}) => {
	return (
		<>
			<Modal
				visible={show}
				onCancel={close}
				className={style.Modal}
				footer={null}
				maskClosable={false}
				closeIcon={<ModalCloseIcon />}
				centered={true}
				width='auto'
				wrapClassName='modal-increase-deposit'
			>
				<h3 className='modal-header'>{header}</h3>
				<p className='modal-text'>{description}</p>
				<div className='modal-timer'>
					<Timer initialTime={timer} direction='backward'>
						<TimerIcon />
						<div className='modal-timer-time'>
							00:
							<Timer.Minutes formatValue={formatTime} />:
							<Timer.Seconds formatValue={formatTime} />
							<p className='modal-timer-title'>{timerTitle}</p>
						</div>
					</Timer>
				</div>
				<Button className='modal-button' type='link' href={href} shape='round'>
					Подробнее <TriangleIcon color='#3C4561' />
				</Button>
			</Modal>
		</>
	);
};

export default ModalIncreaseDeposit;

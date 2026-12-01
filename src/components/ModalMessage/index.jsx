import React from 'react';
import { Modal, Button } from 'antd';
import { ModalCloseIcon } from '../../assets/icons';
import style from './index.module.scss';
import './index.scss';

const ModalMessage = ({ img, header, text, isShow, onClose }) => {
	return (
		<>
			<Modal
				visible={isShow}
				className={style.Modal}
				onCancel={onClose}
				footer={null}
				closeIcon={<ModalCloseIcon />}
				width='695px'
			>
				{img}
				<h2 className='modal-header'>{header}</h2>
				<p className='modal-text'>{text}</p>
				<Button
					className='modal-btn'
					type='primary'
					shape='round'
					onClick={onClose}
				>
					Вывести депозит
				</Button>
			</Modal>
		</>
	);
};
export default ModalMessage;

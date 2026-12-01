import React, { useState } from 'react';
import { Modal } from 'antd';

import { SuccessIcon, ModalCloseIcon } from '../../assets/icons';
import styles from './index.module.scss';

const ModalChangePassword = () => {
	const [isShowModal, setShowModal] = useState(true);

	return (
		<Modal
			visible={isShowModal}
			width='auto'
			onCancel={() => setShowModal(false)}
			footer={null}
			className={styles.Modal}
			closeIcon={<ModalCloseIcon />}
			bodyStyle={{
				borderRadius: 5,
			}}
		>
			<div className='modal-icon-ok'>
				<SuccessIcon />
			</div>
			<h3 className='modal-header'>Пароль был заменен!</h3>
			<p className='modal-text'>
				Ваш пароль был успешно заменен и другие слова текста
			</p>
		</Modal>
	);
};
export default ModalChangePassword;

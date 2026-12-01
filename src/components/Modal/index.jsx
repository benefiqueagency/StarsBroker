import React from 'react';

import { Modal } from 'antd';

import './modal.scss';

export default ({ children, className = '', ...rest }) => {
	return (
		<Modal {...rest} className={`dark-modal ${className}`} footer={null}>
			{children}
		</Modal>
	);
};

import React from 'react';

import styles from './index.module.scss';

import { Button } from 'antd';

const CButton = ({ type, className = '', children, ...rest }) => {
	return (
		<button className={`${styles[type]} ${className}`} {...rest}>
			{children}
		</button>
	);
};

export default CButton;

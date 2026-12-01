import React from 'react';

import { Input } from 'antd';

import styles from './index.module.scss';

const CInput = ({ className = '', ...rest }) => (
	<Input {...rest} className={`${className} ${styles.darkInput}`} />
);

export default CInput;

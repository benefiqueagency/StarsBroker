import React from 'react';
import styles from './index.module.scss';

import { AiOutlineCheck } from 'react-icons/ai';

const CheckBox = ({ checked = false, onChange = () => {}, className = '' }) => {
	return (
		<div
			className={`${styles.checkbox} ${className} ${
				checked ? styles.checked : ''
			}`}
			onClick={() => onChange()}
		>
			{checked && <AiOutlineCheck color='#3C4561' />}
		</div>
	);
};

export default CheckBox;

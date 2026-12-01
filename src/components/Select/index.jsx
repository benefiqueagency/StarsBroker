import React from 'react';

import { Select as AntSelect } from 'antd';

import './select.scss';

export const Option = AntSelect.Option;

export const Select = ({ className = '', children, ...rest }) => {
	return (
		<AntSelect {...rest} className={`dark-select ${className}`}>
			{children}
		</AntSelect>
	);
};

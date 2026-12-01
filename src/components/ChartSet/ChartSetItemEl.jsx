import React from 'react';
import { Tooltip } from 'antd';

import './chartSetItem.scss';

const ChartSetItemEl = ({ icon, title, opacity }) => {
	return (
		<div className='chart-set-item' style={{ opacity: opacity }}>
			<Tooltip
				title={title}
				placement='bottom'
				overlayClassName='cart-set-tooltip'
			>
				{icon}
			</Tooltip>
		</div>
	);
};

export default ChartSetItemEl;

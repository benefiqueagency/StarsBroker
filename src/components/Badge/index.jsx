import React from 'react';
import './index.scss';

const bgColor = {
	standard: '#EEEEEE',
	premium: ' #83F6B1',
	vip: '#FFEF63',
};
// 3 types: standard, premium, vip
const Badge = ({ type, borderRound = false }) => {
	const styleBadge =
		type.toLowerCase() === 'vip'
			? {
					background: bgColor[type.toLowerCase()],
					textTransform: 'uppercase',
			  }
			: {
					background: bgColor[type.toLowerCase()],
			  };
	const border = borderRound ? { borderRadius: '5px' } : {};
	return (
		<div className='badge' style={{ ...styleBadge, ...border }}>
			{type}
		</div>
	);
};

export default Badge;

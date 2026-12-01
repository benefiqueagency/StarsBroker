import React from 'react';
import Triangle from '../../assets/icons/Triangle';
import './encodingsEl.scss';

const EncodingsEl = ({ encoding }) => {
	const { name, value, percent, up } = encoding;
	return (
		<div className='home-encodings-item'>
			{name} {value}
			<span className={up ? 'rotate' : null}>
				<Triangle color={up ? '#83F6B1' : '#FF8080'} />
			</span>
			{up ? (
				<span style={{ color: '#83F6B1' }}>+{percent}%</span>
			) : (
				<span style={{ color: '#FF8080' }}>-{percent}%</span>
			)}
		</div>
	);
};

export default EncodingsEl;

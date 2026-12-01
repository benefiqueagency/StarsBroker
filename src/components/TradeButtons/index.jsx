import React from 'react';
import { Tooltip } from 'antd';
import iconTriangle from '../../assets/icons/icon-triangle.svg';
import './index.scss';

const parseFloat = (number) => {
	const numbers = number.toString().split('.');
	return (
		<>
			$<span style={{ fontSize: '18px' }}>{numbers[0]}</span>.{numbers[1]}
		</>
	);
};

const TradeButtons = ({ overlap }) => {
	return (
		<div className='trade-buttons'>
			<button className='trade-buttons__btn'>
				<img
					className='trade-buttons__triangle'
					src={iconTriangle}
					alt='triangle'
				/>
				82<span className='trade-buttons__btn_percent'>%</span>
			</button>
			<Tooltip
				title={parseFloat(overlap)}
				placement='left'
				overlayClassName='trade-buttons-tooltip'
			>
				<button className='trade-buttons__overlap'>
					перекрытие{' '}
					<span className='trade-buttons__overlap_multiplier'>x</span>
					2.5
				</button>
			</Tooltip>
			<button className='trade-buttons__btn'>
				82<span className='trade-buttons__btn_percent'>%</span>
				<img
					className='trade-buttons__triangle'
					src={iconTriangle}
					alt='triangle'
				/>
			</button>
		</div>
	);
};
export default TradeButtons;

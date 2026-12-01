import React, { useState } from 'react';
import { Input, Tooltip } from 'antd';
import { InfoStakeIcon } from '../../assets/icons';
import style from './index.module.scss';
import './index.scss';

const step = 50;
const tooltipText =
	'Значимость этих проблем настолько очевидна, что рамки и место обучения кадров обеспечивает широкому кругу (специалистов) участие в ';
const StakeAmount = () => {
	const [inputValue, setInputValue] = useState(60);
	const plusInputValue = () => setInputValue(inputValue + step);
	const minusInputValue = () => setInputValue(inputValue - step);
	return (
		<div className='stake-box'>
			<div className='stake-box__title'>
				<span>Сумма ставки</span>
				<Tooltip
					title={tooltipText}
					placement='leftTop'
					overlayClassName='stake-tooltip'
				>
					<span>
						<InfoStakeIcon />
					</span>
				</Tooltip>
			</div>
			<Input prefix='$' value={inputValue} className={style.Input} />
			<div>
				<button onClick={minusInputValue} className='stake-box__btn'>
					<span>-</span>
				</button>
				<button onClick={plusInputValue} className='stake-box__btn'>
					<span>+</span>
				</button>
			</div>
		</div>
	);
};

export default StakeAmount;

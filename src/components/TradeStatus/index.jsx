import React from 'react';
import { Card } from 'antd';
import { TriangleIcon } from '../../assets/icons';

import './index.scss';
const cardType = {
	open: {
		text: 'Сделака открыта!',
		className: 'colors-green',
	},
	lost: {
		text: 'Сделка проиграна',
		className: 'colors-red red-money',
	},
	canceled: {
		text: 'Сделка отменена',
		className: 'colors-white',
	},
	won: {
		text: 'Сделка выиграна!',
		className: 'colors-green green-money',
	},
	notOpen: {
		text: 'Сделка не открылась =(',
		className: 'colors-red',
	},
	refund: {
		text: 'Возрат по сделке',
		className: 'colors-yellow',
	},
};

const parseFloat = (number) => {
	const numbers = number.toString().split('.');
	return (
		<>
			{numbers[0]}
			<span style={{ fontSize: '16px' }}>.{numbers[1]}</span>
		</>
	);
};
// eslint-disable-next-line no-lone-blocks
{
	/* TYPE: open, lost, canceled, won, notOpen, refund */
}
const TradeStatus = ({ type, money, time }) => {
	const CardMoneyOne = () => (
		<div className='card__money'>
			<span className='card-before'>{money[0]}</span>
		</div>
	);
	const CardMoneyTwo = () => (
		<div className='card__money'>
			<span className='card__money-item card-before'>
				{parseFloat(money[0])}
			</span>
			<span className='card__money-item card-before'>{money[1]}</span>
		</div>
	);

	return (
		<div className={`card-wrapper ${cardType[type].className}`}>
			<Card title={cardType[type].text} bordered={false} style={{ width: 300 }}>
				<div className='card__content-wrap'>
					<div className='card__time-wrap'>
						<div>
							<span className='card__coin'>SB Coin</span>
							<TriangleIcon />
						</div>
						<div className='card__time'>
							{time[0]}
							<span className='card-svg-gray'>
								<TriangleIcon color='#eee' />
							</span>
							{time[1]}
						</div>
					</div>
					{money.length === 1 ? <CardMoneyOne /> : <CardMoneyTwo />}
				</div>
			</Card>
		</div>
	);
};
export default TradeStatus;

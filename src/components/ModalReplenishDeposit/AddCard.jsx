import React from 'react';
import { CheckMarkIcon } from '../../assets/icons';
import './addCard.scss';

const AddCard = ({ replenish, get, selected }) => {
	return (
		<div className={selected ? 'add-card add-card-selected' : 'add-card'}>
			<div>Пополнить на</div>
			<div className='add-card-number'>$ {replenish}</div>
			<div className='add-card-green'>Получить</div>
			<div className={selected ? 'add-card-green add-card-big-number' : 'add-card-green add-card-number'}>$ {get}</div>
			{selected ? (
				<span
					className='add-card-icon'
					style={{ color: '#3C4561', background: '#83F6B1', border: 'none' }}
				>
					<CheckMarkIcon color='#3C4561' />
				</span>
			) : (
				<span className='add-card-icon'></span>
			)}
		</div>
	);
};

export default AddCard;

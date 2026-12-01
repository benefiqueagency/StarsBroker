import React, { Component } from 'react';
import Timer from 'react-compound-timer';
import { Modal, Button, Select } from 'antd';
import { ModalCloseIcon, TimerIcon } from '../../assets/icons';
import AddCard from './AddCard';
import ModalInfo from './ModalInfo';

import style from './index.module.scss';
import './index.scss';

const { Option, OptGroup } = Select;

const TIMER_TIME = 959999;

export default class ModalReplenishDeposit extends Component {
	state = {
		infoModalVisible: false,
		boxes: [
			{
				replenish: 50,
				get: 100,
				selected: false,
			},
			{
				replenish: 100,
				get: 200,
				selected: true,
			},
			{
				replenish: 500,
				get: 1000,
				selected: false,
			},
		],
		toggleHideClass: false,
	};

	showInfoModal = () => this.setState({ infoModalVisible: true });
	handleCancel = () => {
		this.setState({ toggleHideClass: false });
		this.props.setShowState();
	};
	CancelInfoModal = () => this.setState({ infoModalVisible: false });
	handleToggleHideClass = () =>
		this.setState({ toggleHideClass: !this.state.toggleHideClass });

	handleBoxClick = (e) => {
		const elem = e.currentTarget.id;
		this.setState((state) => {
			return {
				boxes: state.boxes.map((el, i) => {
					if (+elem === i) return { ...el, selected: true };
					return { ...el, selected: false };
				}),
			};
		});
	};

	render() {
		const { boxes, infoModalVisible, toggleHideClass } = this.state;
		const { isShow } = this.props;
		const formatTime = (value) => (value < 10 ? `0${value}` : value);

		return (
			<>
				<Modal
					visible={isShow}
					onCancel={this.handleCancel}
					className={style.Modal}
					footer={null}
					mask={false}
					closeIcon={<ModalCloseIcon />}
					destroyOnClose={true}
					centered={true}
					width='auto'
					wrapClassName='replenish-deposit'
				>
					<div className='modal-percent'>+100%</div>
					<div className='modal-timer'>
						<Timer initialTime={TIMER_TIME} direction='backward'>
							<TimerIcon />
							00:
							<Timer.Minutes formatValue={formatTime} />:
							<Timer.Seconds formatValue={formatTime} />
						</Timer>
					</div>
					<h2 className='modal-header'>Увеличьте свой депозит!</h2>
					<div
						className={
							toggleHideClass
								? 'modal-select-wrapper'
								: 'modal-select-wrapper hide'
						}
					>
						<Select
							defaultValue='cart'
							style={{ width: 270 }}
							dropdownStyle={{ background: '#3c4561' }}
							// dropdownClassName='select-option'
							// onChange={handleChange}
						>
							<OptGroup>
								<Option value='cart'>Банковская карта</Option>
								<Option value='bitcoin'>Биткоин</Option>
								<Option value='count'>Выставить счет</Option>
							</OptGroup>
						</Select>
					</div>
					<div
						className={
							toggleHideClass ? 'add-card-wrapper hide' : 'add-card-wrapper'
						}
					>
						{this.state.boxes.map((el, ind) => (
							<div onClick={this.handleBoxClick} key={ind} id={ind}>
								<AddCard
									replenish={el.replenish}
									get={el.get}
									selected={el.selected}
								/>
							</div>
						))}
					</div>
					<Button
						className={
							toggleHideClass ? 'modal-button' : 'modal-button show-mobile'
						}
						type='primary'
						shape='round'
						onClick={this.handleToggleHideClass}
						style={{ display: toggleHideClass ? 'none' : 'inline-block' }}
					>
						Пополнить
					</Button>
					<div
						className={toggleHideClass ? 'modal-footer' : 'modal-footer hide'}
					>
						<div className='credited'>
							<span>${boxes.find((el) => el.selected === true).get},00</span>{' '}
							будет зачислено вам на счет
						</div>
						<Button
							className='modal-button-back'
							type='primary'
							shape='round'
							ghost
							onClick={this.handleToggleHideClass}
						>
							Назад
						</Button>
						<Button className='modal-button' type='primary' shape='round'>
							Пополнить
						</Button>
						<div className='modal-title'>
							При пополнении счета с банковской карты списание средств
							происходит по курсу банка клиента
						</div>
						<button className='modal-more' onClick={this.showInfoModal}>
							Подробнее
						</button>
					</div>
				</Modal>
				<ModalInfo
					infoModalVisible={infoModalVisible}
					CancelInfoModal={this.CancelInfoModal}
				/>
			</>
		);
	}
}

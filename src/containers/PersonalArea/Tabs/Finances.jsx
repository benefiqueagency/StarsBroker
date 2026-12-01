import React, { useState } from 'react';

import mainStyles from '../index.module.scss';
import styles from './styles/finances.module.scss';
import Button from '../../../components/Button';
import SquareButton from '../../../components/SquareButton';
import Input from '../../../components/Input';
import Modal from '../../../components/Modal';
import CheckBox from '../../../components/CheckBox';
import Badge from '../../../components/Badge';
import { Select, Option } from '../../../components/Select';
import { useHistory, Switch, Route } from 'react-router-dom';
import Person from '../../../components/PersonalArea/Person';

import verticalSeparatorImg from '../../../assets/img/vertical-separator.png';
import separatorImg from '../../../assets/img/separator.png';

import Arrow from '../../../assets/icons/Arrrow';

import IntlMessages from '../../../utils/intlMessages';

import { FaCcVisa } from 'react-icons/fa';
import {
	AiOutlineDollarCircle,
	AiOutlineCheck,
	AiFillExclamationCircle,
} from 'react-icons/ai';

const Finances = () => {
	const history = useHistory();
	const [activePlan, setActivePlan] = useState('standart');
	const [checkboxStates, setCheckStates] = useState([
		false,
		false,
		false,
		false,
	]);
	const [confirmationModal, setConfirmationModal] = useState(false);

	console.log(history.location);
	return (
		<div className={styles.container}>
			<div className={styles.containerDuo}>
				<div className={styles.formBlock}>
					<div className={styles.horizontalWrapper} style={{ width: '400px' }}>
						<SquareButton
							onClick={() => history.push('/personal/finances/charge')}
							type={
								history.location.pathname === '/personal/finances/charge'
									? 'primary'
									: 'secondary'
							}
							style={{
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
							}}
						>
							<Arrow
								color={
									history.location.pathname !== '/personal/finances/charge'
										? '#91ACD4'
										: '#3C4561'
								}
							/>
							&nbsp; <IntlMessages id='personal.finances.charge' />
						</SquareButton>
						<SquareButton
							onClick={() => history.push('/personal/finances/withdraw')}
							type={
								history.location.pathname === '/personal/finances/withdraw'
									? 'primary'
									: 'secondary'
							}
							style={{
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
							}}
						>
							<Arrow
								color={
									history.location.pathname !== '/personal/finances/withdraw'
										? '#91ACD4'
										: '#3C4561'
								}
								style={{
									transform: 'rotate(180deg)',
								}}
							/>
							&nbsp; <IntlMessages id='personal.finances.withdraw_funds' />
						</SquareButton>
					</div>
					<Switch>
						<Route
							path='/personal/finances/charge'
							component={() => (
								<>
									<div className={styles.verticalCenteredWrapper}>
										<div className={styles.negativeText}>
											<IntlMessages id='personal.finances.deposit_method' />
										</div>
										<Select style={{ width: '350px' }} defaultValue=''>
											<Option
												value=''
												style={{ display: 'flex', alignItems: ' center' }}
											>
												<FaCcVisa /> &nbsp;Visa/MasterCard
											</Option>
										</Select>
									</div>
									<div className={styles.verticalCenteredWrapper}>
										<div className={styles.negativeText}>
											<IntlMessages id='personal.finances.topup_amount' />
										</div>
										<div
											className={`${styles.horizontalWrapper} ${styles.chargeInput}`}
										>
											<Input
												type='number'
												prefix={<AiOutlineDollarCircle size={18} />}
												style={{ width: '350px' }}
											/>
											<div className={styles.selectedBonus}>+25%</div>
										</div>
										<span className={styles.redText}>
											<IntlMessages id='personal.finances.minimum_deposit_amount' />
										</span>
									</div>
									<div className={styles.verticalCenteredWrapper}>
										<div
											className={`${styles.horizontalWrapper} ${styles.chargeBlocksWrapper}`}
										>
											<div
												className={`${styles.chargeBlock} ${
													activePlan === 'standart'
														? styles.chargeBlockActive
														: ''
												}`}
												onClick={() => setActivePlan('standart')}
											>
												<Badge type='standart' />
												<div style={{ marginBottom: '10px' }}></div>
												<div
													className={`${styles.positiveText} ${styles.light}`}
												>
													<IntlMessages id='personal.finances.replenishment_from' />
													$10
												</div>
												<div
													className={`${styles.positiveText} ${styles.bold}`}
												>
													<IntlMessages id='personal.finances.bonus' />
													&nbsp;: +25%
												</div>

												<div
													className={`${styles.positiveText} ${styles.bold}`}
												>
													<IntlMessages id='personal.finances.profitability' />
													&nbsp;:<span className={styles.greenText}>82%</span>
												</div>
												<div className={`${styles.checkbox}`} />
												<div
													className={`${styles.chargeBlockChecker} ${
														activePlan === 'standart'
															? styles.chargeBlockCheckerActive
															: ''
													}`}
												>
													{activePlan === 'standart' ? <AiOutlineCheck /> : ''}
												</div>
											</div>
											<div
												className={`${styles.chargeBlock} ${
													activePlan === 'premium'
														? styles.chargeBlockActive
														: ''
												}`}
												onClick={() => setActivePlan('premium')}
											>
												<Badge type='premium' />
												<div style={{ marginBottom: '10px' }}></div>
												<div
													className={`${styles.positiveText} ${styles.light}`}
												>
													<IntlMessages id='personal.finances.replenishment_from' />
													&nbsp;$300
												</div>
												<div
													className={`${styles.positiveText} ${styles.bold}`}
												>
													<IntlMessages id='personal.finances.bonus' />
													&nbsp;<span className={styles.greenText}>+50%</span>
												</div>
												<div
													className={`${styles.positiveText} ${styles.bold}`}
												>
													<IntlMessages id='personal.finances.profitability' />
													&nbsp;<span className={styles.greenText}>82%</span>
												</div>
												<div className={`${styles.checkbox}`} />
												<div
													className={`${styles.chargeBlockChecker} ${
														activePlan === 'premium'
															? styles.chargeBlockCheckerActive
															: ''
													}`}
												>
													{activePlan === 'premium' ? <AiOutlineCheck /> : ''}
												</div>
											</div>
											<div
												className={`${styles.chargeBlock} ${
													activePlan === 'vip' ? styles.chargeBlockActive : ''
												}`}
												onClick={() => setActivePlan('vip')}
											>
												<Badge type='vip' />
												<div style={{ marginBottom: '10px' }}></div>
												<div
													className={`${styles.positiveText} ${styles.light}`}
												>
													<IntlMessages id='personal.finances.replenishment_from' />
													&nbsp;$1000
												</div>
												<div
													className={`${styles.positiveText} ${styles.bold}`}
												>
													<IntlMessages id='personal.finances.bonus' />
													&nbsp;<span className={styles.greenText}>+100%</span>
												</div>
												<div
													className={`${styles.positiveText} ${styles.bold}`}
												>
													<IntlMessages id='personal.finances.profitability' />
													<span className={styles.greenText}>92%</span>
												</div>
												<div className={`${styles.checkbox}`} />
												<div
													className={`${styles.chargeBlockChecker} ${
														activePlan === 'vip'
															? styles.chargeBlockCheckerActive
															: ''
													}`}
												>
													{activePlan === 'vip' ? <AiOutlineCheck /> : ''}
												</div>
											</div>
										</div>
										<div className={styles.dottedDivider}></div>
										<Button
											type='primary'
											onClick={() => setConfirmationModal(true)}
										>
											<IntlMessages id='personal.finances.topupaccount' />
										</Button>
										<br />
										<div
											className={`${styles.positiveText} ${styles.horizontalWrapper}`}
											style={{
												display: 'flex',
												alignItems: 'center',
												justifyContent: 'center',
												marginTop: '15px',
											}}
										>
											<CheckBox checked={true} />
											&nbsp;
											<IntlMessages id='personal.finances.i_agree_to_receive_any_bonuses' />
											&nbsp;&nbsp;
										</div>
										<div style={{ marginBottom: '30px' }}></div>
										<div
											className={`${styles.negativeText} ${styles.light}`}
											style={{ width: '400px', textAlign: 'center' }}
										>
											<IntlMessages id='personal.finances.descr1' />
											&nbsp;
										</div>
										<div className={`${styles.negativeText} ${styles.dotted}`}>
											<IntlMessages id='personal.finances.detailed' />
										</div>
									</div>
								</>
							)}
						/>
						<Route
							path='/personal/finances/withdraw'
							component={() => <>...</>}
						/>
					</Switch>
				</div>
				<div className={styles.personalDataBlock}>
					<img
						src={verticalSeparatorImg}
						alt=''
						style={{ position: 'relative', left: '-30px', height: '630px' }}
					/>
					<div>
						<div className={styles.accountInfo}>
							<div className={styles.personCard}>
								<Person staticView={true} />
							</div>
							<div className={styles.balanceInfo}>
								<div className={styles.positiveText}>
									<IntlMessages id='personal.finances.your_balance' />
									&nbsp;:
								</div>
								<div className={styles.greenText} style={{ fontSize: '32px' }}>
									$212<span style={{ fontSize: '20px' }}>.75</span>
								</div>
								<div style={{ display: 'flex', alignItems: 'center' }}>
									<span
										style={{
											color: '#83F6B1',
											opacity: '0.5',
											fontSize: '18px',
										}}
									>
										<IntlMessages id='personal.finances.bonus' />
										&nbsp;
									</span>{' '}
									<span className={styles.greenText}>&nbsp;$0.00</span>&nbsp;
									<AiFillExclamationCircle size={20} color='#83F6B1' />
								</div>
							</div>
						</div>
						<img className={styles.separator} src={separatorImg} alt='' />
						<div className={styles.info}>
							<div className={styles.summaryInfo}>
								<div className={styles.summaryInfoTitle}>
									<IntlMessages id='personal.finances.minimum_deposit_amount' />
								</div>
								<div className={styles.summaryInfoValue}>$ 10</div>
							</div>
							<div className={styles.summaryInfo}>
								<div className={styles.summaryInfoTitle}>
									<IntlMessages id='personal.finances.minimum_withdrawal_amount' />
								</div>
								<div className={styles.summaryInfoValue}>$ 20</div>
							</div>
							<div className={styles.summaryInfo}>
								<div className={styles.summaryInfoTitle}>
									<IntlMessages id='personal.finances.options_yield' />
								</div>
								<div className={styles.summaryInfoValue}>82%</div>
							</div>
							<div className={styles.summaryInfo}>
								<div className={styles.summaryInfoTitle}>
									<IntlMessages id='personal.finances.deposit_bonus' />
								</div>
								<div className={styles.summaryInfoValue}>+25%</div>
							</div>
							<br />
							<div className={styles.summaryInfo}>
								<div className={styles.summaryInfoTitle}>
									<IntlMessages id='personal.finances.option_vailidity_period' />
								</div>
								<div
									className={`${styles.summaryInfoValue} ${styles.greenText}`}
								>
									+25%
								</div>
							</div>
							<br />
							<div className={styles.summaryInfo}>
								<div className={styles.summaryInfoTitle}>
									<IntlMessages id='personal.finances.withdrawal_request_processing_time' />
								</div>
								<div className={styles.summaryInfoValue}>
									48 <IntlMessages id='personal.finances.hours' />
								</div>
							</div>
							<div className={styles.summaryInfo}>
								<div className={styles.summaryInfoTitle}>
									<IntlMessages id='personal.finances.dedicated_manager' />
								</div>
								<div className={styles.summaryInfoValue}>Нет</div>
							</div>
						</div>
						<br />
						<br />
						<div className={styles.warningInfo}>
							<IntlMessages id='personal.finances.descr2' />{' '}
							<span className={`${styles.negativeText} ${styles.bold}`}>
								<IntlMessages id='personal.finances.descr3' />
							</span>
							.
						</div>
						<div className={styles.warningInfo}>
							<IntlMessages id='personal.finances.descr' />
						</div>
					</div>
				</div>
			</div>
			<Modal
				visible={confirmationModal}
				width={640}
				onCancel={() => setConfirmationModal(false)}
			>
				<div className={mainStyles.title}>Подтверждение оплаты</div>
				<div className={mainStyles.block}>
					<div className={mainStyles.checkboxContainer}>
						<CheckBox
							checked={checkboxStates[0]}
							onChange={() =>
								setCheckStates(
									checkboxStates.map((state, index) =>
										index === 0 ? !state : state
									)
								)
							}
						/>
					</div>
					<div className={mainStyles.text}>
						Я подтверждаю, что хочу вывести $20.
					</div>
				</div>
				<div className={mainStyles.block}>
					<div className={mainStyles.checkboxContainer}>
						<CheckBox
							checked={checkboxStates[1]}
							onChange={() =>
								setCheckStates(
									checkboxStates.map((state, index) =>
										index === 1 ? !state : state
									)
								)
							}
						/>
					</div>
					<div className={mainStyles.text}>
						Я понимаю, что комиссия фин. оператора в размере $1.1 ( 10% от
						депозита) спишутся с моего баланса.
					</div>
				</div>
				<div className={mainStyles.block}>
					<div className={mainStyles.checkboxContainer}>
						<CheckBox
							checked={checkboxStates[2]}
							onChange={() =>
								setCheckStates(
									checkboxStates.map((state, index) =>
										index === 2 ? !state : state
									)
								)
							}
						/>
					</div>
					<div className={mainStyles.text}>
						Я понимаю, что при выводе все бонусы сгорят.
					</div>
				</div>
				<div className={mainStyles.block}>
					<div className={mainStyles.checkboxContainer}>
						<CheckBox
							checked={checkboxStates[3]}
							onChange={() =>
								setCheckStates(
									checkboxStates.map((state, index) =>
										index === 3 ? !state : state
									)
								)
							}
						/>
					</div>
					<div className={mainStyles.text}>
						Я понимаю, что затраты бонусной программы в размере $0.00 спишутся с
						моего баланса
					</div>
				</div>
				<div className={mainStyles.actions}>
					<Button type='secondary' onClick={() => setConfirmationModal(false)}>
						Отменить выплату
					</Button>
					<Button type='primary'>Подтвердить выплату</Button>
				</div>
			</Modal>
		</div>
	);
};

export default Finances;

import React from 'react';

import { IoIosClose, IoMdCheckmark } from 'react-icons/io';

import styles from './index.module.scss';

import separatorImg from '../../assets/img/separator.png';

const ScoreCard = () => {
	return (
		<div className={styles.container}>
			<div className={styles.header}>
				<div className={styles.title}>Мои счета</div>
				<div className={styles.closeButton}>
					<IoIosClose color='#718cb4' />
				</div>
			</div>
			<div className={styles.separator}>
				<img src={separatorImg} alt='' />
			</div>
			<div className={styles.variants}>
				<div className={styles.variant}>
					<div className={`${styles.checkbox}`}></div>
					<div className={styles.info}>
						<div className={styles.title}>Реальный счет</div>
						<div className={styles.cash} style={{ color: '#83F6B1' }}>
							$00.<span style={{ fontSize: '18px' }}>00</span>
						</div>
					</div>
					<div className={styles.link}>Пополнить</div>
				</div>
				<div className={`${styles.variant} ${styles.active}`}>
					<div className={`${styles.checkbox} ${styles.active}`}>
						<IoMdCheckmark color='#3C4561' />
					</div>
					<div className={styles.info}>
						<div className={styles.title}>Учебный счет</div>
						<div className={styles.cash} style={{ color: '#FFEF63' }}>
							$00.<span style={{ fontSize: '18px' }}>00</span>
						</div>
					</div>
					<div className={styles.link}>Восполнить</div>
				</div>
			</div>
		</div>
	);
};

export default ScoreCard;

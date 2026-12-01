import React from 'react';
import moment from 'moment';

import { AiOutlineCaretRight } from 'react-icons/ai';

import styles from './index.module.scss';

const BDateTime = ({ start, end, date }) => (
	<div className={styles.container}>
		<div className={styles.start}>{start}</div>
		<AiOutlineCaretRight color='#7081b3' />
		<div className={styles.end}>{end}</div>
		<div className={styles.date}>{moment(date).format('DD.MM.YYYY')}</div>
	</div>
);

export default BDateTime;

import React from 'react';

import styles from './index.module.scss';

const DuoFlag = ({ firstOne, secondOne }) => {
	return (
		<div className={styles.container}>
			<div
				className={styles.flagContainer}
				style={{
					backgroundImage: `url(${require(`../../assets/img/flags/${firstOne}.png`)})`,
				}}
			></div>
			<div
				className={styles.flagContainer}
				style={{
					backgroundImage: `url(${require(`../../assets/img/flags/${secondOne}.png`)})`,
				}}
			></div>
		</div>
	);
};

export default DuoFlag;

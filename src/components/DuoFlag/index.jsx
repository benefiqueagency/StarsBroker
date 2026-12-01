import React from 'react';

import styles from './index.module.scss';

const flags = import.meta.glob('../../assets/img/flags/*.png', {
	eager: true,
	import: 'default',
});
const flagUrl = (name) => flags[`../../assets/img/flags/${name}.png`];

const DuoFlag = ({ firstOne, secondOne }) => {
	return (
		<div className={styles.container}>
			<div
				className={styles.flagContainer}
				style={{
					backgroundImage: `url(${flagUrl(firstOne)})`,
				}}
			></div>
			<div
				className={styles.flagContainer}
				style={{
					backgroundImage: `url(${flagUrl(secondOne)})`,
				}}
			></div>
		</div>
	);
};

export default DuoFlag;

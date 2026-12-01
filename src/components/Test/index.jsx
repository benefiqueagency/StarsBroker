import React from 'react';
import ChangePassword from '../ChangePassword';
import styles from '../../app/index.module.scss';
import { Modal } from 'antd';

const Test = () => {
	return (
		<>
			<Modal
				width={420}
				visible={true}
				footer={null}
				className={styles.Modal}
				bodyStyle={{
					borderRadius: 5,
					paddingBottom: 0,
				}}
			>
				<div
					style={{
						display: 'flex',
						justifyContent: 'center',
						marginTop: 29,
						flexDirection: 'column',
					}}
				>
					<ChangePassword />
				</div>
			</Modal>
		</>
	);
};

export default Test;

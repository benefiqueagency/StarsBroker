import React, { useState } from 'react';
import TransparentAsyncTable from '../TransparentAsyncTable';
import { Typography } from 'antd';
import styles from './index.module.scss';

const columns = [
	{
		title: 'Дата операции',
		dataIndex: 'date_of_operation',
		key: 'date_of_operation',
	},
	{
		title: 'ID Операции',
		dataIndex: 'id_of_operation',
		key: 'id_of_operation',
	},
	{
		title: 'Способ пополнения',
		dataIndex: 'deposit_method',
		key: 'deposit_method',
	},
	{
		title: 'Статус',
		dataIndex: 'status',
		key: 'status',
	},
	{
		title: 'Сумма',
		dataIndex: 'amount',
		key: 'amount',
	},
];

// Deposit history arrives with the finance API; until then the table is empty.
const fetchData = () => Promise.resolve([]);

const ChargeHistory = () => {
	return (
		<div className={styles.BoxSpacing}>
			<Typography
				className={styles.Title}
				align='center'
				style={{ marginBottom: '45px' }}
			>
				История пополнений
			</Typography>
			<TransparentAsyncTable
				columns={columns}
				fetchData={fetchData}
				collapseLimit={6}
			/>
		</div>
	);
};

export default ChargeHistory;

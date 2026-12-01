import React, { useState } from 'react';
import TransparentAsyncTable from '../TransparentAsyncTable';
import { Typography } from 'antd';
import styles from './index.module.scss';
import { gql } from '@apollo/client';
import { useQuery } from '@apollo/react-hooks';

const GET_TRADES_HISTORY = gql`
	query getTrades($token: String!, $type: String!) {
		getTradesHistory(token: $token, type: $type) {
			tid
			uid
			asset
			direction
			amount
			percent
			stime
			etime
			sprice
			eprice
			rab
			rar
		}
	}
`;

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

const fetchData = () => {
	const data = [
		{
			date_of_operation: (
				<span style={{ color: '#EEEEEE' }}>20.20.2020 | 16:00</span>
			),
			id_of_operation: <span style={{ color: '#91ACD4' }}>512345</span>,
			deposit_method: <span style={{ color: '#91ACD4' }}>Visa/MasterCard</span>,
			status: <span style={{ color: '#EEEEEE' }}>В обработке</span>,
			amount: <span style={{ color: '#83F6B1' }}>$50</span>,
		},
		{
			date_of_operation: (
				<span style={{ color: '#EEEEEE' }}>20.20.2020 | 16:00</span>
			),
			id_of_operation: <span style={{ color: '#91ACD4' }}>512345</span>,
			deposit_method: <span style={{ color: '#91ACD4' }}>Visa/MasterCard</span>,
			status: <span style={{ color: '#EEEEEE' }}>В обработке</span>,
			amount: <span style={{ color: '#83F6B1' }}>$50</span>,
		},
		{
			date_of_operation: (
				<span style={{ color: '#EEEEEE' }}>20.20.2020 | 16:00</span>
			),
			id_of_operation: <span style={{ color: '#91ACD4' }}>512345</span>,
			deposit_method: <span style={{ color: '#91ACD4' }}>Visa/MasterCard</span>,
			status: <span style={{ color: '#EEEEEE' }}>В обработке</span>,
			amount: <span style={{ color: '#83F6B1' }}>$50</span>,
		},
		{
			date_of_operation: (
				<span style={{ color: '#EEEEEE' }}>20.20.2020 | 16:00</span>
			),
			id_of_operation: <span style={{ color: '#91ACD4' }}>512345</span>,
			deposit_method: <span style={{ color: '#91ACD4' }}>Visa/MasterCard</span>,
			status: <span style={{ color: '#EEEEEE' }}>В обработке</span>,
			amount: <span style={{ color: '#83F6B1' }}>$50</span>,
		},
		{
			date_of_operation: (
				<span style={{ color: '#EEEEEE' }}>20.20.2020 | 16:00</span>
			),
			id_of_operation: <span style={{ color: '#91ACD4' }}>512345</span>,
			deposit_method: <span style={{ color: '#91ACD4' }}>Visa/MasterCard</span>,
			status: <span style={{ color: '#EEEEEE' }}>В обработке</span>,
			amount: <span style={{ color: '#83F6B1' }}>$50</span>,
		},
		{
			date_of_operation: (
				<span style={{ color: '#EEEEEE' }}>20.20.2020 | 16:00</span>
			),
			id_of_operation: <span style={{ color: '#91ACD4' }}>512345</span>,
			deposit_method: <span style={{ color: '#91ACD4' }}>Visa/MasterCard</span>,
			status: <span style={{ color: '#EEEEEE' }}>В обработке</span>,
			amount: <span style={{ color: '#83F6B1' }}>$50</span>,
		},
		{
			date_of_operation: (
				<span style={{ color: '#EEEEEE' }}>20.20.2020 | 16:00</span>
			),
			id_of_operation: <span style={{ color: '#91ACD4' }}>512345</span>,
			deposit_method: <span style={{ color: '#91ACD4' }}>Visa/MasterCard</span>,
			status: <span style={{ color: '#EEEEEE' }}>В обработке</span>,
			amount: <span style={{ color: '#83F6B1' }}>$50</span>,
		},
		{
			date_of_operation: (
				<span style={{ color: '#EEEEEE' }}>20.20.2020 | 16:00</span>
			),
			id_of_operation: <span style={{ color: '#91ACD4' }}>512345</span>,
			deposit_method: <span style={{ color: '#91ACD4' }}>Visa/MasterCard</span>,
			status: <span style={{ color: '#EEEEEE' }}>В обработке</span>,
			amount: <span style={{ color: '#83F6B1' }}>$50</span>,
		},
	];
	return new Promise((resolve) => {
		setTimeout(() => {
			resolve(data);
		}, 5 * 1000);
	});
};

const ChargeHistory = () => {
	const { loading, error, data } = useQuery(GET_TRADES_HISTORY, {
		variables: {
			token: localStorage.getItem('authToken'),
			type: 'demo',
		},
	});

	console.log(loading, error, data);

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

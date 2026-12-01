import React, { useState, useEffect } from 'react';

import styles from '../index.module.scss';
import TransparentAsyncTable from '../../../components/TransparentAsyncTable';
import { Select, Option } from '../../../components/Select';
import BDateTime from '../../../components/BDateTime';
import { GoTriangleUp, GoTriangleDown } from 'react-icons/go';

import DuoFlag from '../../../components/DuoFlag';

const columns = [
	{
		title: 'ID',
		dataIndex: 'id',
		key: 'id',
	},
	{
		title: 'ID Операции',
		dataIndex: 'id_of_operation',
		key: 'id_of_operation',
	},
	{
		title: 'Время и дата сделки',
		dataIndex: 'date_time',
		key: 'date_time',
	},
	{
		title: 'Статус',
		dataIndex: 'status',
		key: 'status',
	},
	{
		title: 'Вложения',
		dataIndex: 'investment',
		key: 'investment',
	},
	{
		title: 'Прибыль',
		dataIndex: 'profit',
		key: 'profit',
	},
];

const DealHistory = () => {
	const [filters, setFilters] = useState({
		status: 'Live',
		active: ['EURGBP'],
		fStatus: ['win'],
		period: 'last 7 days',
	});

	const [values, setValues] = useState([]);

	const [dataOnLoad, setDataOnLoad] = useState(true);
	const [currentData, setCurrentData] = useState([
		{
			id: (
				<span style={{ color: '#EEEEEE' }}>
					<GoTriangleUp color='#83F6B1' />
					&nbsp; 1199561
				</span>
			),
			id_of_operation: (
				<div
					style={{
						color: '#91ACD4',
						alignItems: 'center',
						display: 'flex',
						justifyContent: 'center',
					}}
				>
					<DuoFlag firstOne='United-States' secondOne='Japan' /> &nbsp; USD/JPY
				</div>
			),
			date_time: (
				<div style={{ display: 'flex', justifyContent: 'center' }}>
					<BDateTime start={`06:42:40`} end={`06:39:40`} date={`2020-02-20`} />
				</div>
			),
			status: '1.64394',
			investment: <span style={{ color: '#EEEEEE' }}>$25</span>,
			profit: (
				<span style={{ color: '#83F6B1', fontSize: '20px' }}>
					+$52<span style={{ fontSize: '14px' }}>.27</span>
				</span>
			),
		},
		{
			id: (
				<span style={{ color: '#EEEEEE' }}>
					<GoTriangleDown color='#FF8080' />
					&nbsp; 1199561
				</span>
			),
			id_of_operation: (
				<div
					style={{
						color: '#91ACD4',
						alignItems: 'center',
						display: 'flex',
						justifyContent: 'center',
					}}
				>
					<DuoFlag firstOne='Japan' secondOne='United-States' /> &nbsp; JPY/USD
				</div>
			),
			date_time: (
				<div style={{ display: 'flex', justifyContent: 'center' }}>
					<BDateTime start={`06:42:40`} end={`06:39:40`} date={`2020-02-20`} />
				</div>
			),
			status: '1.64394',
			investment: <span style={{ color: '#EEEEEE' }}>$25</span>,
			profit: (
				<span style={{ color: '#FFEF63', fontSize: '20px' }}>
					+$52<span style={{ fontSize: '14px' }}>.27</span>
				</span>
			),
		},
		{
			id: (
				<span style={{ color: '#EEEEEE' }}>
					<GoTriangleUp color='#83F6B1' />
					&nbsp; 1199561
				</span>
			),
			id_of_operation: (
				<div
					style={{
						color: '#91ACD4',
						alignItems: 'center',
						display: 'flex',
						justifyContent: 'center',
					}}
				>
					<DuoFlag firstOne='Vanuatu' secondOne='Vietnam' /> &nbsp; VAN/VIE
				</div>
			),
			date_time: (
				<div style={{ display: 'flex', justifyContent: 'center' }}>
					<BDateTime start={`06:42:40`} end={`06:39:40`} date={`2020-02-20`} />
				</div>
			),
			status: '1.64394',
			investment: <span style={{ color: '#EEEEEE' }}>$25</span>,
			profit: (
				<span style={{ color: '#FF8080', fontSize: '20px' }}>
					+$52<span style={{ fontSize: '14px' }}>.27</span>
				</span>
			),
		},
		{
			id: (
				<span style={{ color: '#EEEEEE' }}>
					<GoTriangleUp color='#83F6B1' />
					&nbsp; 1199561
				</span>
			),
			id_of_operation: (
				<div
					style={{
						color: '#91ACD4',
						alignItems: 'center',
						display: 'flex',
						justifyContent: 'center',
					}}
				>
					<DuoFlag firstOne='United-States' secondOne='Japan' /> &nbsp; USD/JPY
				</div>
			),
			date_time: (
				<div style={{ display: 'flex', justifyContent: 'center' }}>
					<BDateTime start={`06:42:40`} end={`06:39:40`} date={`2020-02-20`} />
				</div>
			),
			status: '1.64394',
			investment: <span style={{ color: '#EEEEEE' }}>$25</span>,
			profit: (
				<span style={{ color: '#FF8080', fontSize: '20px' }}>
					+$52<span style={{ fontSize: '14px' }}>.27</span>
				</span>
			),
		},
		{
			id: (
				<span style={{ color: '#EEEEEE' }}>
					<GoTriangleUp color='#83F6B1' />
					&nbsp; 1199561
				</span>
			),
			id_of_operation: (
				<div
					style={{
						color: '#91ACD4',
						alignItems: 'center',
						display: 'flex',
						justifyContent: 'center',
					}}
				>
					<DuoFlag firstOne='United-States' secondOne='Japan' /> &nbsp; USD/JPY
				</div>
			),
			date_time: (
				<div style={{ display: 'flex', justifyContent: 'center' }}>
					<BDateTime start={`06:42:40`} end={`06:39:40`} date={`2020-02-20`} />
				</div>
			),
			status: '1.64394',
			investment: <span style={{ color: '#EEEEEE' }}>$25</span>,
			profit: (
				<span style={{ color: '#FF8080', fontSize: '20px' }}>
					+$52<span style={{ fontSize: '14px' }}>.27</span>
				</span>
			),
		},
		{
			id: (
				<span style={{ color: '#EEEEEE' }}>
					<GoTriangleUp color='#83F6B1' />
					&nbsp; 1199561
				</span>
			),
			id_of_operation: (
				<div
					style={{
						color: '#91ACD4',
						alignItems: 'center',
						display: 'flex',
						justifyContent: 'center',
					}}
				>
					<DuoFlag firstOne='United-States' secondOne='Japan' /> &nbsp; USD/JPY
				</div>
			),
			date_time: (
				<div style={{ display: 'flex', justifyContent: 'center' }}>
					<BDateTime start={`06:42:40`} end={`06:39:40`} date={`2020-02-20`} />
				</div>
			),
			status: '1.64394',
			investment: <span style={{ color: '#EEEEEE' }}>$25</span>,
			profit: (
				<span style={{ color: '#FF8080', fontSize: '20px' }}>
					+$52<span style={{ fontSize: '14px' }}>.27</span>
				</span>
			),
		},
	]);

	useEffect(() => {
		setTimeout(() => {
			setDataOnLoad(false);
		}, 5000);
	}, []);

	return (
		<div
			className={`${styles.containerA} DealHistory`}
			style={{ marginLeft: '5px' }}
		>
			<div className={styles.horizontalActionsBar}>
				<Select
					value={filters.status}
					showArrow={true}
					showSearch={false}
					onChange={(value) => setFilters({ ...filters, status: value })}
					style={{ width: '250px' }}
				>
					<Option value='Live'>Live</Option>
					<Option value='Demo'>Demo</Option>
				</Select>
				<Select
					value={filters.active}
					showArrow={true}
					showSearch={false}
					mode='multiple'
					onChange={(values) => setFilters({ ...filters, active: values })}
					style={{ width: '250px' }}
				>
					<Option value='EURGBP'>EURGBP</Option>
					<Option value='GBPEUR'>GBPEUR</Option>
				</Select>
				<Select
					value={filters.fStatus}
					showArrow={true}
					mode='multiple'
					showSearch={false}
					onChange={(values) => setFilters({ ...filters, fStatus: values })}
					style={{ width: '250px' }}
				>
					<Option value='win'>Win</Option>
					<Option value='lose'>Lose</Option>
					<Option value='pay_back'>Pay Back</Option>
					<Option value='canceled'>Canceled</Option>
				</Select>
				<Select
					value={filters.period}
					showArrow={true}
					showSearch={false}
					onChange={(value) => setFilters({ ...filters, period: value })}
					style={{ width: '250px' }}
				>
					<Option value='today'>Today</Option>
					<Option value='yesterday'>Yesterday</Option>
					<Option value='last_30_days'>Last 30 Days</Option>
					<Option value='this_month'>This Month</Option>
					<Option value='last_month'>Last Month</Option>
				</Select>
			</div>
			<TransparentAsyncTable
				columns={columns}
				topBorder={true}
				borderWidth={'95%'}
				customStyles={{
					tBody: {
						backgroundColor: '#3C4561',
					},
				}}
				onLoad={dataOnLoad}
				data={currentData}
			/>
		</div>
	);
};

export default DealHistory;

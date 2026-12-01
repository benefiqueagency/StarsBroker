import React, { useEffect, useState, Fragment } from 'react';
import styles from './index.module.scss';
import { Button } from 'antd';

import PropagateLoader from 'react-spinners/PropagateLoader';

const TransparentTable = ({
	columns,
	fetchData,
	data,
	collapseLimit = 3,
	onLoad = null,
	topBorder = false,
	borderWidth = '100%',
	customStyles = {
		tHead: {},
		tBody: {},
		tBodyRow: {},
		tBodyCol: {},
	},
}) => {
	const [showAll, setShowAll] = useState(false);
	const [rows, setRows] = useState(null);

	useEffect(() => {
		if (fetchData) {
			fetchData().then((data) => setRows(data));
		} else {
			setRows(data);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [data, fetchData]);

	const onLoadData = [
		<Fragment key={1}>
			<tr className={styles.rowSpacer}></tr>
			<tr className={styles.row} align='center'>
				<td colSpan={columns.length}>
					<div className={styles.loaderWrapper}>
						<PropagateLoader color={'rgba(145, 172, 212, 0.5)'} />
					</div>
				</td>
			</tr>
		</Fragment>,
		<Fragment key={2}>
			<tr className={styles.rowSpacer}></tr>
			<tr className={styles.row} align='center'>
				<td colSpan={columns.length}>
					<div className={styles.loaderWrapper}>
						<PropagateLoader color={'rgba(145, 172, 212, 0.5)'} />
					</div>
				</td>
			</tr>
		</Fragment>,
		<Fragment key={3}>
			<tr className={styles.rowSpacer}></tr>
			<tr className={styles.row} align='center'>
				<td colSpan={columns.length}>
					<div className={styles.loaderWrapper}>
						<PropagateLoader color={'rgba(145, 172, 212, 0.5)'} />
					</div>
				</td>
			</tr>
		</Fragment>,
	];

	return (
		<div className={styles.tableContainer}>
			<div style={{ position: 'relative' }}>
				{topBorder && (
					<div
						style={{
							width: borderWidth,
							margin: '0 auto',
						}}
					>
						<div style={{ borderTop: '2px solid rgba(145,172,212,0.3)' }}></div>
					</div>
				)}
				<div
					style={{
						position: ' absolute',
						top: '45px',
						width: '100%',
					}}
				>
					<div
						style={{
							borderTop: '2px solid rgba(145,172,212,0.3)',
							width: borderWidth,
							margin: '0 auto',
						}}
					></div>
				</div>
			</div>
			<table className={styles.table}>
				<thead
					style={{
						...customStyles.tHead,
					}}
				>
					<tr>
						{columns.map((column) => (
							<th key={column.key}>{column.title}</th>
						))}
					</tr>
				</thead>
				<tbody style={customStyles.tBody}>
					<tr className={styles.headerSpace}></tr>
					{rows && !onLoad
						? rows
								.filter((_, index) => {
									if (showAll) {
										return true;
									} else {
										if (index < collapseLimit) {
											return true;
										} else {
											return false;
										}
									}
								})
								.map((row, index) => (
									<Fragment key={`row-${index}`}>
										<tr className={styles.rowSpacer}></tr>
										<tr className={styles.row} style={customStyles.tBodyRow}>
											{columns.map((column, index) => (
												<td
													key={index}
													align='center'
													style={customStyles.tBodyCol}
												>
													{row[column.key]}
												</td>
											))}
										</tr>
									</Fragment>
								))
						: onLoadData}
				</tbody>
			</table>
			<div className={styles.actions}>
				{(rows || []).length > collapseLimit && !showAll && (
					<Button type='primary' onClick={() => setShowAll(true)}>
						Показать еще
					</Button>
				)}
			</div>
		</div>
	);
};

export default TransparentTable;

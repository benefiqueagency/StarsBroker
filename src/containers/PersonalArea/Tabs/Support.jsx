import React, { useState } from 'react';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import { CopyIcon } from '../../../assets/icons';

import Modal from '../../../components/Modal';
import CheckBox from '../../../components/CheckBox';
import Button from '../../../components/Button';

import qrDemoImage from '../../../assets/img/qr_demo.png';

import { MdTimer } from 'react-icons/md';

import styles from './styles/support.module.scss';
import mainStyles from '../index.module.scss';

const Support = () => {
	const [copySuccess, setCopySuccess] = useState(null);

	return (
		<div className={styles.container}>
			<img src={qrDemoImage} className={styles.qrCode} alt='' />
			<br />
			<div className={styles.whiteTitle}>Оплата депозита через Bitcoin</div>
			<CopyToClipboard text={`ID 2281488`} onCopy={() => setCopySuccess(true)}>
				<span className={styles.CopyToClipBoard}>
					ID 2281488 &nbsp;
					<CopyIcon />
				</span>
			</CopyToClipboard>
			<p className={styles.negativeText}>
				Для завершения операции переведите{' '}
				<span style={{ color: '#83F6B1' }}>0.00871135 BTC</span> на адрес ниже,
				или отсканируйте QR код через свой мобильный кошелек
			</p>
			<div className={styles.VerifyMobile}>
				13tL5oHakHbsv1kGUtkLuE4hkyzGcyijmt&nbsp;
				<CopyToClipboard text='219492' onCopy={() => setCopySuccess(true)}>
					<CopyIcon className={styles.CopyToClipBoard} />
				</CopyToClipboard>
			</div>
			<br />
			<div className={styles.positiveText}>
				<div style={{ marginBottom: '5px' }}>Адрес действителен еще:</div>
				<div
					style={{
						color: '#83F6B1',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
					}}
				>
					<MdTimer size={40} />
					&nbsp;<span style={{ fontSize: '22px' }}>00:00:00</span>
				</div>
			</div>
			<br />
			<div className={styles.positiveText}>
				<span style={{ color: '#83F6B1' }}>
					$150.<span style={{ fontSize: '10px' }}>00</span>
				</span>{' '}
				будет зачислено вам на счет
			</div>
			<br />
			<br />
			<div className={styles.negativeText}>
				До завершения оплаты НЕ ЗАКРЫВАЙТЕ И НЕ ОБНОВЛЯЙТЕ эту страницу
			</div>
			<br />
			<div
				style={{
					color: '#91ACD4',
					textDecoration: 'underline dotted',
				}}
			>
				Вернуться назад
			</div>
		</div>
	);
};

export default Support;

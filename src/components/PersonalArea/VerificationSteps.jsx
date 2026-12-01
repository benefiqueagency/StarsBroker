import React, { useState } from 'react';
import rightSideStyles from './index.module.scss';
import { ArrowCircleIcon, CopyIcon, InfoGreenIcon } from '../../assets/icons';
import SeparatorRightSide from '../../assets/img/separator-rightside.png';
import { CopyToClipboard } from 'react-copy-to-clipboard';

import DropZone from '../../components/DropZone';

const VerificationSteps = () => {
	const [value, setValue] = useState('');
	const [copied, setCopySuccess] = useState(false);
	const [dropZones, setDropZones] = useState([[], []]);
	return (
		<div className={rightSideStyles.RightSide}>
			<div className={rightSideStyles.SecondHalf}>
				<div className={rightSideStyles.Title}>
					<div
						style={{
							display: 'flex',
							alignItems: 'flex-end',
							justifyContent: 'center',
						}}
					>
						<span style={{ color: '#eee' }}>Шаг 1. Верификация телефона</span>
						<InfoGreenIcon />
					</div>
				</div>
				<div>
					<div
						style={{
							textAlign: 'center',
							color: 'rgba(145, 172, 212, 0.7)',
							padding: '0 40px',
						}}
					>
						Чтобы{' '}
						<span
							style={{ color: 'rgba(145, 172, 212, 1)', fontWeight: 'bold' }}
						>
							указать
						</span>{' '}
						и{' '}
						<span
							style={{ color: 'rgba(145, 172, 212, 1)', fontWeight: 'bold' }}
						>
							верифицировать номер телефона
						</span>
						, перейдите к нашему
						<span className={rightSideStyles.GreenDotted}>Telegram-боту</span>,
						нажмите кнопку{' '}
						<span
							style={{ color: 'rgba(145, 172, 212, 1)', fontWeight: 'bold' }}
						>
							“START”
						</span>{' '}
						(или введите команду /start) и следуйте инструкциям бота.
					</div>
					<div
						style={{
							textAlign: 'center',
							marginTop: 16,
							color: 'rgba(145, 172, 212, 0.7)',
							padding: '0 40px',
						}}
					>
						После{' '}
						<span
							style={{ color: 'rgba(145, 172, 212, 1)', fontWeight: 'bold' }}
						>
							верификации номера телефона
						</span>{' '}
						с помощью бота обновите текущую страницу, чтобы увидеть изминения.
					</div>
				</div>
				<div className={rightSideStyles.VerifyMobile}>
					219492
					<CopyToClipboard text='219492' onCopy={() => setCopySuccess(true)}>
						<CopyIcon className={rightSideStyles.CopyToClipBoard} />
					</CopyToClipboard>
				</div>
				<div style={{ marginTop: 56 }}>
					<img src={SeparatorRightSide} alt='separator' />
				</div>
				<div className={rightSideStyles.Title}>
					<div
						style={{
							display: 'flex',
							alignItems: 'flex-end',
							justifyContent: 'center',
						}}
					>
						<span style={{ color: '#eee', marginTop: 50 }}>
							Шаг 2. Верификация аккаунта
						</span>
						<InfoGreenIcon />
					</div>
				</div>
				<div
					style={{
						textAlign: 'center',
						color: 'rgba(145, 172, 212, 0.7)',
						fontFamily: 'GilroyMedium',
						padding: '0 40px',
					}}
				>
					Чтобы верифицировать аккаунт, перенесите в область, или выберите файл
					вручную, в формате JPEG или PNG, с отсканированной первой страницей
					паспорта с вашей фотографией, именем, фамилией и датой рождения.{' '}
					<span style={{ color: 'rgba(145, 172, 212, 1)', fontWeight: 'bold' }}>
						Эти данные должны полностью совпадать с данными, указанными в левой
						части страницы.
					</span>
				</div>
				<div
					style={{
						textAlign: 'center',
						marginTop: 8,
						color: 'rgba(145, 172, 212, 0.7)',
						padding: '0 40px',
					}}
				>
					После загрузки документа нажмите кнопку “Отправить”
				</div>
				<div style={{ width: '90%', margin: '15px 0px' }}>
					<DropZone
						defaultFiles={dropZones[0]}
						onChange={(files) => {
							setDropZones(
								dropZones.map((dropZoneFiles, index) => {
									if (index === 0) {
										return files;
									}
									return dropZoneFiles;
								})
							);
						}}
					/>
				</div>
				<div
					style={{
						textAlign: 'center',
						color: 'rgba(145, 172, 212, 0.7)',
						padding: '20px 40px 0px 40px',
					}}
				>
					Обратим Ваше внимание, что верификация аккаунта может занимать до 1
					недели
				</div>
				<div style={{ marginTop: 56 }}>
					<img src={SeparatorRightSide} alt='separator' />
				</div>
				<div className={rightSideStyles.Title}>
					<div
						style={{
							display: 'flex',
							alignItems: 'flex-end',
							justifyContent: 'center',
						}}
					>
						<span style={{ color: '#eee', marginTop: 50 }}>
							Шаг 3. Верификация карты
						</span>
						<InfoGreenIcon />
					</div>
				</div>
				<div
					style={{
						textAlign: 'center',
						color: 'rgba(145, 172, 212, 0.7)',
						fontFamily: 'GilroyMedium',
						padding: '0 40px',
					}}
				>
					Для увеличения лимитов на пополнение депозита, загрузите фото лицевой
					стороны банковской карты&nbsp;
					<span style={{ color: 'rgba(145, 172, 212, 1)', fontWeight: 'bold' }}>
						с видиомй областью <span style={{ color: '#83F6B1' }}>12</span>{' '}
						чисел номера карты
					</span>
				</div>
				<div
					style={{
						textAlign: 'center',
						marginTop: 8,
						color: 'rgba(145, 172, 212, 0.7)',
					}}
				>
					После загрузки документа нажмите кнопку “Отправить”
				</div>
				<div style={{ width: '90%', margin: '15px 0px' }}>
					<DropZone
						defaultFiles={dropZones[1]}
						onChange={(files) => {
							setDropZones(
								dropZones.map((dropZoneFiles, index) => {
									if (index === 1) {
										return files;
									}
									return dropZoneFiles;
								})
							);
						}}
					/>
				</div>
			</div>
		</div>
	);
};

export default VerificationSteps;

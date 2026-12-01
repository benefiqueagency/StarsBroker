import React, { useState, useRef } from 'react';

import Vip from '../../assets/img/vip.png';
import Avatar from '../../assets/img/avatar.png';
import SepAvatarRight from '../../assets/img/sep_avatarRight.png';
import { CheckMarkIcon, CopyIcon } from '../../assets/icons';
import { DeleteOutlined } from '@ant-design/icons';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import styles from './index.module.scss';
import { FormattedMessage } from 'react-intl';
import { useAuth } from '../../auth/AuthProvider';

const Person = ({ staticView = false }) => {
	const { user: userDetail } = useAuth();
	const fileUploadInputRef = useRef();
	const [, setCopySuccess] = useState(false);
	const [base64, setBase64] = useState('');
	const [isRemovedImage, setIsRemovedImage] = useState(false);

	const handleUpload = (e) => {
		const files = e.target.files;
		if (files[0] && files[0].size < 1500000) {
			for (let i = 0; i < files.length; i++) {
				const file = files[i];
				const reader = new FileReader();
				reader.readAsDataURL(file);
				reader.onload = () => {
					setBase64(reader.result);
					setIsRemovedImage(true);
				};
			}
		}
	};

	const removeImage = () => {
		setBase64('');
		setIsRemovedImage(true);
	};

	const staticContainerStyles = {
		paddingTop: '0',
		paddingLeft: '0',
	};

	return (
		<div
			className={styles.SiderTop}
			style={staticView ? staticContainerStyles : {}}
		>
			<div
				style={{
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
				}}
			>
				<span className={styles.Avatar}>
					{isRemovedImage && <DeleteOutlined onClick={removeImage} />}
					<img src={base64 !== '' ? base64 : Avatar} alt='avatar' />
				</span>
				{!staticView && (
					<>
						<span
							className={styles.Dotted}
							onClick={() => fileUploadInputRef.current.click()}
						>
							<FormattedMessage id='profile.uploadAvatar' />
						</span>
						<input
							ref={fileUploadInputRef}
							type='file'
							style={{ display: 'none' }}
							onChange={handleUpload}
							accept='image/png, .jpeg, .jpg, image/gif'
						/>
					</>
				)}
			</div>
			{!staticView && (
				<div style={{ marginLeft: 30 }}>
					<img src={SepAvatarRight} alt='separator' />
				</div>
			)}

			<div
				style={{
					display: 'flex',
					flexDirection: 'column',
					marginLeft: staticView ? 5 : 36,
					marginTop: 13,
				}}
			>
				<span>{userDetail && userDetail.username}</span>
				<span
					style={{ color: '#91ACD4', display: 'flex', alignItems: 'center' }}
				>
					<span>ID {userDetail && userDetail.id}</span>
					<CopyToClipboard
						text={String(userDetail ? userDetail.id : '')}
						onCopy={() => setCopySuccess(true)}
					>
						<span className={styles.CopyToClipBoard}>
							<CopyIcon />
						</span>
					</CopyToClipboard>
				</span>
				<span style={{ color: '#91ACD4' }}>
					<img src={Vip} alt='vip' />{' '}
					<span style={{ marginLeft: 8, textTransform: 'uppercase' }}>{userDetail && userDetail.status}</span>
				</span>
				{!staticView && userDetail && userDetail.emailVerified && (
					<span style={{ color: '#83F6B1', paddingTop: 5 }}>
						<CheckMarkIcon /> <FormattedMessage id='profile.emailVerified' />
					</span>
				)}
			</div>
		</div>
	);
};

export default Person;

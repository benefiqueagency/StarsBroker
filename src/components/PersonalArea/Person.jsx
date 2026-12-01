import React, { useState, useRef, useEffect } from 'react';

import Vip from '../../assets/img/vip.png';
import Avatar from '../../assets/img/avatar.png';
import SepAvatarRight from '../../assets/img/sep_avatarRight.png';
import { CheckMarkIcon, CopyIcon } from '../../assets/icons';
import { DeleteOutlined } from '@ant-design/icons';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import styles from './index.module.scss';
import { useMutation } from '@apollo/client';
import { gql } from '@apollo/client';
import FourThousandOneClient from '../../apolloClients/ForThousandOne';

export const UPLOAD_FILE = gql`
	mutation singleUpload($file: Upload!, $token: String!, $imgtype: String!) {
		singleUpload(file: $file, token: $token, imgtype: $imgtype) {
			filename
		}
	}
`;

const Person = ({ userDetail, staticView = false }) => {
	const fileUploadInputRef = useRef();
	const [file, setCoverFile] = useState(null);
	const [cover, setCover] = useState(Avatar);
	const [token, setToken] = useState('');
	const [imgtype, setImgtype] = useState('');
	const [copied, setCopySuccess] = useState(false);
	console.log(file, '++++++++++++++++++++');
	const [uploadGQL] = useMutation(UPLOAD_FILE, {
		client: FourThousandOneClient,
		variables: {
			file: file,
			token: token,
			imgtype: imgtype,
		},
	});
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
		const token = localStorage.getItem('token');
		const imgtype = 'a';
		const file = files[0];
		setImgtype(imgtype);
		setToken(token);
		setCoverFile(file);
	};

	useEffect(() => {
		if (file !== null) {
			uploadGQL({ variables: { file, token, imgtype } });
		}
	}, [file]);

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
							Загрузить аватар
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
						text={userDetail && userDetail.id}
						onCopy={() => setCopySuccess(true)}
					>
						<span className={styles.CopyToClipBoard}>
							<CopyIcon />
						</span>
					</CopyToClipboard>
				</span>
				<span style={{ color: '#91ACD4' }}>
					<img src={Vip} alt='vip' />{' '}
					<span style={{ marginLeft: 8 }}>до 24.12.2020</span>
				</span>
				{!staticView && (
					<span style={{ color: '#83F6B1', paddingTop: 5 }}>
						<CheckMarkIcon /> VERIFIED
					</span>
				)}
			</div>
		</div>
	);
};

export default Person;

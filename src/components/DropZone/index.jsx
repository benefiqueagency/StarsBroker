import React, { useCallback, useRef, useState, useEffect } from 'react';
import { ArrowCircleIcon } from '../../assets/icons';
import { useDropzone } from 'react-dropzone';
import IntlMessages from '../../utils/intlMessages';
import { v4 as uuid } from 'uuid';

import styles from './index.module.scss';

const DropZone = ({ onChange = () => {}, defaultFiles, hasArrow = true }) => {
	const isImage = (file) => file.type.indexOf('image/') !== -1;

	const [localFiles, setLocalFiles] = useState([]);
	const [base64Images, setBase64Images] = useState({});
	const onDrop = useCallback((acceptedFiles) => {
		onChange(
			acceptedFiles
				.filter((file) => isImage(file))
				.map((file) => {
					return {
						file,
						uuid: uuid(),
					};
				})
		);
		setLocalFiles(
			acceptedFiles
				.filter((file) => isImage(file))
				.map((file) => {
					return {
						file,
						uuid: uuid(),
					};
				})
		);
	}, []);
	const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

	const inputRef = useRef();

	const intoBase64 = (file) =>
		new Promise((resolve) => {
			const reader = new FileReader();
			reader.onloadend = () => {
				resolve(reader.result);
			};
			reader.readAsDataURL(file);
		});

	useEffect(() => {
		setLocalFiles(
			defaultFiles.map((file) => {
				if (!file.uuid) {
					return {
						...file,
						uuid: uuid(),
					};
				}
				return file;
			})
		);
	}, []);

	const transformImagesIntoBase64 = async () => {
		let images = {};

		for await (let file of localFiles) {
			const base64 = await intoBase64(file.file);
			images[file.uuid] = base64;
		}
		setBase64Images(images);
	};

	useEffect(() => {
		transformImagesIntoBase64();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [localFiles]);

	return (
		<div
			style={{
				color: '#eee',
				minHeight: 94,
				borderRadius: 5,
				border: '2px dotted #91ACD4',
				position: 'relative',
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				justifyContent: 'center',
				outline: '0',
				marginTop: 24,
				cursor: 'pointer',
				width: '100%',
				backgroundColor: isDragActive ? '#2e3953' : 'transparent',
			}}
			{...getRootProps()}
			onClick={() => inputRef.current.click()}
		>
			{hasArrow && (
				<div style={{ position: 'absolute', right: -4, top: -83 }}>
					<ArrowCircleIcon />
				</div>
			)}
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					height: '50px',
					flexDirection: 'column',
					marginTop: '15px',
				}}
			>
				<span>
					<IntlMessages id='component.dropzone.drag_file_here' />,
				</span>
				<span>
					<IntlMessages id='component.dropzone.or' />{' '}
					<span
						style={{
							color: '#83F6B1',
							borderBottom: '1px solid #83F6B1',
							borderBottomStyle: 'dotted',
						}}
					>
						<IntlMessages id='component.dropzone.select' />
					</span>{' '}
					<IntlMessages id='component.dropzone.yourself' />
				</span>
			</div>
			<div
				style={{
					alignItems: 'center',
					flexDirection: 'column',
					display: 'grid',
					gridTemplateColumns: 'auto auto auto auto',
					gridGap: '15px',
					textAlign: 'left',
					minHeight: '15px',
					margin: '5px 0',
					width: '100%',
				}}
			>
				{localFiles.map((file, index) => (
					<div
						key={index}
						style={{
							position: 'relative',
							display: 'flex',
							justifyContent: 'space-between',
							color: '#83F6B1',
							width: '100%',
							padding: '0 8%',
							alignItems: 'center',
							margin: '3px 0',
						}}
						onClick={(e) => {
							e.stopPropagation();
							const newFileStack = localFiles.filter(
								(_file, cIndex) => cIndex !== index
							);
							setLocalFiles(newFileStack);
							onChange(newFileStack);
						}}
					>
						<div className={styles.previewContainer}>
							{base64Images[file.uuid] && (
								<>
									<img
										src={base64Images[file.uuid]}
										className={styles.preview}
										alt=''
									/>
									<div className={styles.removeButton}>X</div>
								</>
							)}
						</div>
					</div>
				))}
			</div>
			<input
				{...getInputProps}
				type={'file'}
				style={{ display: 'none' }}
				ref={inputRef}
				multiple
				onChange={({ target }) => {
					if (target.files) {
						onChange(
							Array.from(target.files)
								.filter((file) => isImage(file))
								.map((file) => {
									return {
										file,
										uuid: uuid(),
									};
								})
						);
						setLocalFiles(
							Array.from(target.files)
								.filter((file) => isImage(file))
								.map((file) => {
									return {
										file,
										uuid: uuid(),
									};
								})
						);
					}
				}}
			/>
		</div>
	);
};

export default DropZone;

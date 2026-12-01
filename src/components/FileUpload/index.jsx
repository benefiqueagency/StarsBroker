import React from 'react';
import { Mutation } from '@apollo/client/react/components';
import { gql } from '@apollo/client';

export const UPLOAD_FILE = gql`
	mutation uploadFile($file: Upload!) {
		uploadFile(file: $file) {
			filename
		}
	}
`;

const FileUpload = () => {
	return (
		<Mutation mutation={UPLOAD_FILE}>
			{(uploadFile) => (
				<input
					type='file'
					required
					onChange={({
						target: {
							validity,
							files: [file],
						},
					}) => validity.valid && uploadFile({ variables: { file } })}
				/>
			)}
		</Mutation>
	);
};

export default FileUpload;

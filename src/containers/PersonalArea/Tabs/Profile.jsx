import React from 'react';

import { useHistory } from 'react-router-dom';

import styles from '../index.module.scss';

import Person from '../../../components/PersonalArea/Person';
import ContactForm from '../../../components/PersonalArea/ContactForm';
import VerificationSteps from '../../../components/PersonalArea/VerificationSteps';

const Profile = () => {
	const history = useHistory();

	return (
		<div className={styles.containerWrapperDuo}>
			<div
				className={styles.container}
				style={{
					maxWidth: '570px',
					borderLeft: '3px solid #3C4561',
					borderTop: '3px solid #3C4561',
					borderBottom: '3px solid #3C4561',
					borderBottomLeftRadius: '5px',
				}}
			>
				<Person userDetail={history.location.state} />
				<ContactForm />
			</div>
			<div
				className={styles.container}
				style={{
					maxWidth: '580px',
					border: '3px solid #3C4561',
					borderTopRightRadius: '5px',
					borderBottomRightRadius: '5px',
					borderBottomLeftRadius: '5px',
				}}
			>
				<VerificationSteps />
			</div>
		</div>
	);
};

export default Profile;

import React from 'react';
import { Layout } from 'antd';
import { Link } from 'react-router-dom';
import { FormattedMessage } from 'react-intl';
import Pay from '../../assets/img/pay.png';
import { SUPPORT_EMAIL } from '../../constants';
import styles from './index.module.scss';

const { Footer } = Layout;

const LINKS = [
	['/legal/terms', 'legal.terms.title'],
	['/legal/privacy', 'legal.privacy.title'],
	['/legal/risk', 'legal.risk.title'],
	['/legal/affiliate', 'legal.affiliate.title'],
];

const FooterBar = () => (
	<Footer className={styles.Footer}>
		<div className={styles.Notice}>
			<FormattedMessage
				id='footer.notice'
				values={{
					email: (
						<a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: '#83F6B1' }}>
							{SUPPORT_EMAIL}
						</a>
					),
				}}
			/>
		</div>
		<nav className={styles.FooterLinks}>
			{LINKS.map(([to, id]) => (
				<Link key={to} to={to} className={styles.FooterLink}>
					<FormattedMessage id={id} />
				</Link>
			))}
		</nav>
		<div className={styles.Divider} />
		<div style={{ marginTop: 31, marginBottom: 41 }}>
			<img src={Pay} alt='' />
		</div>
		<div style={{ textAlign: 'center' }}>
			<FormattedMessage id='footer.risk' />
		</div>
	</Footer>
);

export default FooterBar;

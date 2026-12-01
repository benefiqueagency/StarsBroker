import { useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { Link } from 'react-router-dom';
import { PlusOutlined } from '@ant-design/icons';
import { PageLayout } from '../../layouts';
import { SUPPORT_EMAIL } from '../../constants';
import styles from './Faq.module.scss';

const COUNT = 10;

export const Faq = () => {
	const [open, setOpen] = useState(1);
	const email = <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>;
	return (
		<PageLayout>
			<div className={styles.Wrap}>
				<h1 className={styles.Title}>
					<FormattedMessage id='faq.title' />
				</h1>
				<p className={styles.Lead}>
					<FormattedMessage id='faq.lead' />
				</p>
				<div className={styles.List}>
					{Array.from({ length: COUNT }, (_, i) => i + 1).map((n) => {
						const active = open === n;
						return (
							<div key={n} className={`${styles.Item} ${active ? styles.Active : ''}`}>
								<button type='button' className={styles.Question} aria-expanded={active} onClick={() => setOpen(active ? 0 : n)}>
									<span>
										<FormattedMessage id={`faq.q${n}`} />
									</span>
									<PlusOutlined className={styles.Icon} />
								</button>
								{active && (
									<div className={styles.Answer}>
										<FormattedMessage id={`faq.a${n}`} values={{ email }} />
									</div>
								)}
							</div>
						);
					})}
				</div>
				<p className={styles.More}>
					<Link to='/personal/support'>
						<FormattedMessage id='menu.support' />
					</Link>
					{' · '}
					{email}
				</p>
			</div>
		</PageLayout>
	);
};

export default Faq;

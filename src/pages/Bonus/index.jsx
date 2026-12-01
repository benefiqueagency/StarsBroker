import { FormattedMessage } from 'react-intl';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { PageLayout } from '../../layouts';
import { LogoMark } from '../../components/Logo';
import { useAuth } from '../../auth/AuthProvider';
import styles from './Bonus.module.scss';

const T = (id, values) => <FormattedMessage id={id} values={values} />;

const OFFERS = [
	{ key: 'demo', tone: 'Green', to: '/trade' },
	{ key: 'deposit', tone: 'Violet', to: '/personal/support?topic=deposit' },
	{ key: 'status', tone: 'Gold', to: '/personal/support' },
];

export const Bonus = () => {
	const { user } = useAuth();
	const history = useHistory();
	const location = useLocation();
	const go = (to) => (user ? history.push(to) : history.push({ pathname: '/register', state: { background: location } }));

	return (
		<PageLayout>
			<div className={styles.Wrap}>
				<h1 className={styles.Title}>{T('bonus.title')}</h1>
				<p className={styles.Lead}>{T('bonus.lead')}</p>
				{OFFERS.map(({ key, tone, to }, i) => (
					<section key={key} className={`${styles.Offer} ${i % 2 ? styles.Reverse : ''}`}>
						<div className={`${styles.Card} ${styles[tone]}`} aria-hidden='true'>
							<span className={styles.CardTop}>
								<LogoMark size={28} />
								<span className={styles.CardTag}>{T(`bonus.${key}.tag`)}</span>
							</span>
							<span className={styles.CardBadge}>{T(`bonus.${key}.badge`)}</span>
							<span className={styles.CardBrand}>quberan</span>
						</div>
						<div className={styles.Info}>
							<h2>{T(`bonus.${key}.title`)}</h2>
							<ul>
								{[1, 2, 3].map((n) => (
									<li key={n}>{T(`bonus.${key}.p${n}`)}</li>
								))}
							</ul>
							<button type='button' className={styles.Btn} onClick={() => go(to)}>
								{T(`bonus.${key}.cta`)}
							</button>
						</div>
					</section>
				))}
				<p className={styles.Note}>
					{T('bonus.note', { terms: <Link to='/legal/terms'>{T('bonus.terms')}</Link> })}
				</p>
			</div>
		</PageLayout>
	);
};

export default Bonus;

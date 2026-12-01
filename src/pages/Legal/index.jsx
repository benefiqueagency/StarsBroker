import React, { useContext } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FormattedMessage } from 'react-intl';
import { PageLayout } from '../../layouts';
import { IntlContext } from '../../config/intlContext';
import NotFound from '../../components/NotFound';
import { LEGAL_DOCS, LEGAL_UPDATED } from './content';
import styles from './index.module.scss';

const ORDER = ['terms', 'privacy', 'risk', 'affiliate'];

const Legal = () => {
	const { doc } = useParams();
	const { locale } = useContext(IntlContext);
	const entry = LEGAL_DOCS[doc];
	if (!entry) return <NotFound />;
	const page = entry[locale] || entry.en;

	return (
		<PageLayout>
			<div className={styles.Wrap}>
				<nav className={styles.Nav}>
					{ORDER.map((key) => (
						<Link key={key} to={`/legal/${key}`} className={key === doc ? styles.Active : undefined}>
							{(LEGAL_DOCS[key][locale] || LEGAL_DOCS[key].en).title}
						</Link>
					))}
				</nav>
				<article className={styles.Doc}>
					<h1>{page.title}</h1>
					<p className={styles.Updated}>
						<FormattedMessage id='legal.updated' values={{ date: LEGAL_UPDATED }} />
					</p>
					{page.sections.map(([heading, paragraphs]) => (
						<section key={heading}>
							<h2>{heading}</h2>
							{paragraphs.map((p) => (
								<p key={p.slice(0, 40)}>{p}</p>
							))}
						</section>
					))}
				</article>
			</div>
		</PageLayout>
	);
};

export default Legal;

import { useCallback, useEffect, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import DefaultAvatar from '../../assets/img/avatar.png';
import styles from './Cabinet.module.scss';

export const T = (id, values) => <FormattedMessage id={id} values={values} />;

// Turns an API error into a readable sentence.
export function useErrorText() {
	const intl = useIntl();
	return (err) => {
		if (!err) return null;
		const id = `error.${err.code || err}`;
		return intl.messages[id] ? intl.formatMessage({ id }) : intl.formatMessage({ id: 'error.server_error' });
	};
}

// Loads data once and on demand; keeps the last good result while reloading.
export function useLoad(fn, deps = []) {
	const [state, setState] = useState({ data: null, loading: true, error: null });
	// eslint-disable-next-line react-hooks/exhaustive-deps
	const load = useCallback(fn, deps);
	const reload = useCallback(() => {
		setState((s) => ({ ...s, loading: true }));
		return load()
			.then((data) => setState({ data, loading: false, error: null }))
			.catch((error) => setState((s) => ({ ...s, loading: false, error })));
	}, [load]);
	useEffect(() => {
		reload();
	}, [reload]);
	return { ...state, reload, setData: (data) => setState((s) => ({ ...s, data: typeof data === 'function' ? data(s.data) : data })) };
}

export const Avatar = ({ src, small, className = '' }) => (
	<img src={src || DefaultAvatar} alt='' className={`${small ? styles.AvatarSmall : styles.Avatar} ${className}`} />
);

export const StatusBadge = ({ status }) => (
	<span className={`${styles.Status} ${styles[`Status_${status}`] || ''}`}>{T(`status.${status || 'standard'}`)}</span>
);

const PILL = {
	won: 'PillGreen',
	done: 'PillGreen',
	approved: 'PillGreen',
	answered: 'PillGreen',
	lost: 'PillRed',
	rejected: 'PillRed',
	pending: 'PillYellow',
	open: 'PillYellow',
};
export const Pill = ({ value, prefix }) => (
	<span className={`${styles.Pill} ${styles[PILL[value]] || ''}`}>{T(`${prefix}.${value}`)}</span>
);

export const Field = ({ label, children, hint }) => (
	<label className={styles.Field}>
		<span>{label}</span>
		{children}
		{hint && <small className={styles.Hint}>{hint}</small>}
	</label>
);

export const Card = ({ title, actions, children, className = '' }) => (
	<section className={`${styles.Card} ${className}`}>
		{(title || actions) && (
			<div className={styles.CardHead}>
				{title && <h3>{title}</h3>}
				{actions}
			</div>
		)}
		{children}
	</section>
);

export const Tabs = ({ value, onChange, items }) => (
	<div className={styles.Tabs}>
		{items.map(([key, label]) => (
			<button key={key} type='button' className={value === key ? styles.TabOn : ''} onClick={() => onChange(key)}>
				{label}
			</button>
		))}
	</div>
);

export const Empty = ({ children }) => <div className={styles.Empty}>{children}</div>;

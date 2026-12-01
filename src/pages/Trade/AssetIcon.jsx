import React from 'react';
import { LogoMark } from '../../components/Logo';
import styles from './Trade.module.scss';

const FLAG_FILES = {
	USD: 'United-States',
	EUR: 'European-Union',
	GBP: 'United-Kingdom',
	JPY: 'Japan',
	AUD: 'Australia',
	CHF: 'Switzerland',
};
const flags = import.meta.glob('../../assets/img/flags/*.png', { eager: true, query: '?url', import: 'default' });
const flagUrl = (code) => flags[`../../assets/img/flags/${FLAG_FILES[code]}.png`];

const CRYPTO = {
	BTC: ['#F7931A', '₿'],
	ETH: ['#627EEA', 'Ξ'],
	SOL: ['#14F195', 'S'],
	XRP: ['#23292F', 'X'],
	LTC: ['#345D9D', 'Ł'],
};

export default function AssetIcon({ asset, size = 28 }) {
	if (!asset) return null;
	if (asset.kind === 'synthetic') return <LogoMark size={size} />;
	if (asset.kind === 'forex') {
		const base = asset.symbol.slice(0, 3);
		const quote = asset.symbol.slice(3, 6);
		return (
			<span className={styles.FlagPair} style={{ width: size * 1.45, height: size }}>
				<img src={flagUrl(base)} alt='' style={{ width: size, height: size }} />
				<img src={flagUrl(quote)} alt='' style={{ width: size, height: size }} />
			</span>
		);
	}
	const code = asset.symbol.replace(/USDT$/, '');
	const [color, letter] = CRYPTO[code] || ['#545E7B', code[0]];
	return (
		<span className={styles.Coin} style={{ width: size, height: size, background: color, fontSize: size * 0.55 }}>
			{letter}
		</span>
	);
}

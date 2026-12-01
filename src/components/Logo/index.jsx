import React from 'react';
import styles from './index.module.scss';

// Quberan mark: an isometric cube that doubles as the letter Q (the tail at the bottom right).
export const LogoMark = ({ size = 36, className }) => (
	<svg
		className={className}
		width={size}
		height={size}
		viewBox='0 0 36 36'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		aria-hidden='true'
	>
		<defs>
			<linearGradient id='qb-top' x1='6' y1='4' x2='30' y2='17' gradientUnits='userSpaceOnUse'>
				<stop stopColor='#B6FFD3' />
				<stop offset='1' stopColor='#83F6B1' />
			</linearGradient>
		</defs>
		<path d='M17 3.5 29 10.5 17 17.5 5 10.5Z' fill='url(#qb-top)' />
		<path d='M5 10.5 17 17.5V31.5L5 24.5Z' fill='#4FD68A' />
		<path d='M29 10.5V24.5L17 31.5V17.5Z' fill='#2E9D63' />
		<path d='M22.5 25.5 32 33' stroke='#83F6B1' strokeWidth='3.2' strokeLinecap='round' />
	</svg>
);

const Logo = ({ size = 36, compact = false, className = '' }) => (
	<span className={`${styles.Logo} ${className}`}>
		<LogoMark size={size} />
		{!compact && <span className={styles.Word}>quberan</span>}
	</span>
);

export default Logo;

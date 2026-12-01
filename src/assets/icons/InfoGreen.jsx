import React from 'react';

const InfoGreen = (props) => (
	<svg
		width='24'
		height='28'
		viewBox='0 0 24 28'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<g filter='url(#filter0_d)'>
			<rect x='4' width='16' height='20' rx='8' fill='#83F6B1' />
			<path
				d='M11.162 11.71L10.784 8V5.2H12.954V8L12.59 11.71H11.162ZM12.716 14.832C12.4827 15.0653 12.2027 15.182 11.876 15.182C11.5493 15.182 11.2693 15.0653 11.036 14.832C10.8027 14.5987 10.686 14.3187 10.686 13.992C10.686 13.6653 10.8027 13.3853 11.036 13.152C11.2693 12.9187 11.5493 12.802 11.876 12.802C12.2027 12.802 12.4827 12.9187 12.716 13.152C12.9493 13.3853 13.066 13.6653 13.066 13.992C13.066 14.3187 12.9493 14.5987 12.716 14.832Z'
				fill='#3C4561'
			/>
		</g>
		<defs>
			<filter
				id='filter0_d'
				x='0'
				y='0'
				width='24'
				height='28'
				filterUnits='userSpaceOnUse'
				colorInterpolationFilters='sRGB'
			>
				<feFlood floodOpacity='0' result='BackgroundImageFix' />
				<feColorMatrix
					in='SourceAlpha'
					type='matrix'
					values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0'
				/>
				<feOffset dy='4' />
				<feGaussianBlur stdDeviation='2' />
				<feColorMatrix
					type='matrix'
					values='0 0 0 0 0.258824 0 0 0 0 0.282353 0 0 0 0 0.411765 0 0 0 0.25 0'
				/>
				<feBlend
					mode='normal'
					in2='BackgroundImageFix'
					result='effect1_dropShadow'
				/>
				<feBlend
					mode='normal'
					in='SourceGraphic'
					in2='effect1_dropShadow'
					result='shape'
				/>
			</filter>
		</defs>
	</svg>
);

export default InfoGreen;

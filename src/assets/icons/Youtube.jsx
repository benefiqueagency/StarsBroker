import React from 'react';

const Youtube = (props) => (
	<svg
		width='36'
		height='36'
		viewBox='0 0 36 36'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<circle cx='18' cy='18' r='17.25' stroke='#EEEEEE' strokeWidth='1.5' />
		<mask
			id='mask0'
			style={{ maskType: 'alpha' }}
			maskUnits='userSpaceOnUse'
			x='7'
			y='7'
			width='22'
			height='22'
		>
			<rect x='7' y='7' width='22' height='22' fill='#3E3F43' />
		</mask>
		<g mask='url(#mask0)'>
			<path
				d='M26.8463 14.999C26.7462 13.8008 26.0317 12.2899 24.5635 12.2358C20.4638 11.9602 15.6069 11.8848 11.4329 12.2358C10.138 12.381 9.25031 13.9583 9.15356 15.1565C8.94881 17.6732 8.94881 19.1055 9.15356 21.6222C9.25144 22.8204 10.1166 24.4068 11.4352 24.5733C15.6587 24.8489 20.492 24.8883 24.5658 24.5733C25.8439 24.3516 26.7496 22.8204 26.8474 21.6222C27.051 19.1044 27.051 17.5158 26.8463 14.999ZM15.7487 21.5817V15.1295L21.374 18.3562L15.7487 21.5817Z'
				fill='#EEEEEE'
			/>
		</g>
	</svg>
);

export default Youtube;

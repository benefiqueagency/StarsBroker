import React from 'react';

const CheckMark = (props) => (
	<svg
		width='11'
		height='10'
		viewBox='0 0 11 10'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<path
			d='M8.67602 0.494558C9.13649 -0.0841691 9.96304 -0.166961 10.5222 0.309639C11.0813 0.786238 11.1613 1.64175 10.7008 2.22048L4.51103 10L0.4479 6.3202C-0.0972205 5.82651 -0.152459 4.9689 0.324521 4.40469C0.801502 3.84047 1.63008 3.78329 2.1752 4.27698L4.20434 6.11469L8.67602 0.494558Z'
			fill={props.color || '#83F6B1'}
		/>
	</svg>
);

export default CheckMark;

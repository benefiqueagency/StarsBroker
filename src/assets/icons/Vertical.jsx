import React from 'react';

const Vertical = (props) => (
	<svg
		width='30'
		height='19'
		viewBox='0 0 30 19'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<rect width='30' height='3' fill='white' />
		<rect y='8' width='30' height='3' fill='white' />
		<rect y='16' width='30' height='3' fill='white' />
	</svg>
);

export default Vertical;

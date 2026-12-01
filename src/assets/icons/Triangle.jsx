import React from 'react';

const Triangle = ({ color = '#FF8080' }) => (
	<svg
		width='19'
		height='9'
		viewBox='0 0 19 9'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
	>
		<path
			d='M9.15613 8.67423C9.34898 8.85692 9.65102 8.85692 9.84387 8.67423L18.0891 0.862977C18.4172 0.552119 18.1972 1.03661e-07 17.7452 1.62026e-07L1.25479 2.29136e-06C0.802795 2.34972e-06 0.582792 0.552121 0.91092 0.862979L9.15613 8.67423Z'
			fill={color}
		/>
	</svg>
);

export default Triangle;

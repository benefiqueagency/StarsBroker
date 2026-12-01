import React from 'react';

const TabMore = (props) => (
	<svg
		width='29'
		height='7'
		viewBox='0 0 29 7'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<path
			d='M7 3.5C7 5.433 5.433 7 3.5 7C1.567 7 0 5.433 0 3.5C0 1.567 1.567 0 3.5 0C5.433 0 7 1.567 7 3.5Z'
			fill={props.color || '#91ACD4'}
		/>
		<path
			d='M18 3.5C18 5.433 16.433 7 14.5 7C12.567 7 11 5.433 11 3.5C11 1.567 12.567 0 14.5 0C16.433 0 18 1.567 18 3.5Z'
			fill={props.color || '#91ACD4'}
		/>
		<path
			d='M29 3.5C29 5.433 27.433 7 25.5 7C23.567 7 22 5.433 22 3.5C22 1.567 23.567 0 25.5 0C27.433 0 29 1.567 29 3.5Z'
			fill={props.color || '#91ACD4'}
		/>
	</svg>
);

export default TabMore;

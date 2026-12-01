import React, { useState } from 'react';
import { Dropdown } from 'antd';
import { ChartSetItem } from '../ChartSet';
import './chartSetDropdown.scss';

const ChartSetDropdownEl = ({ iconArray }) => {
	const [activeItem, setActiveItem] = useState(0);
	const DropdownItemClick = (e) => setActiveItem(e.currentTarget.id)

	const DropdownItems = iconArray.map((item, i) => (
		<div key={i} id={i} onClick={DropdownItemClick}>
			<ChartSetItem icon={item} />
		</div>
	));
	return (
		<div className='dropdown-wrapper-carts'>
			<Dropdown
				overlay={<div>{DropdownItems}</div>}
				trigger={['click']}
				overlayClassName='dropdown-wrapper-carts'
			>
				<div className='dropdown-header'>
					{<ChartSetItem icon={iconArray[activeItem]} />}
				</div>
			</Dropdown>
		</div>
	);
};

export default ChartSetDropdownEl;

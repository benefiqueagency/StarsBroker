import React from 'react';
import {
	TabTradingIcon,
	TabDemoIcon,
	TabHistoryIcon,
	TabLeadersIcon,
	TabTournamentsIcon,
} from '../../assets/icons';

export const activeColor = '#eee';

export const TabsElementsArr = [
	{
		icon: <TabTradingIcon />,
		iconActive: <TabTradingIcon color={activeColor} />,
		title: 'Торговля',
		mainText: 'Trading',
		count: 1,
	},
	{
		icon: <TabDemoIcon />,
		iconActive: <TabDemoIcon color={activeColor} />,
		title: 'Демо',
		mainText: 'Demo',
		count: 0,
	},
	{
		icon: <TabHistoryIcon />,
		iconActive: <TabHistoryIcon color={activeColor} />,
		title: 'История',
		mainText: 'History',
		count: 3,
	},
	{
		icon: <TabLeadersIcon />,
		iconActive: <TabLeadersIcon color={activeColor} />,
		title: 'Лидеры',
		mainText: 'Лидеры',
		count: 0,
	},
	{
		icon: <TabTournamentsIcon />,
		iconActive: <TabTournamentsIcon color={activeColor} />,
		title: 'Турниры',
		mainText: 'Турниры',
		count: 5,
	},
];

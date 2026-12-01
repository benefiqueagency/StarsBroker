import React from 'react';
// import TradeStatus from '../TradeStatus';
// import TradeButtons from '../TradeButtons';
// import ModalReplenishDeposit from '../ModalReplenishDeposit';
// import { ModalBellIcon } from '../../assets/icons';
import ModalChangePassword from '../ModalChangePassword';
import TabsBlock from '../TabsBlock';
import {
	IndicatorsIcon,
	ChartIcon,
	BarsChartIcon,
	CandlestickChartIcon,
} from '../../assets/icons';
import { ChartSetDropdown, ChartSetItem } from '../ChartSet';
// CHART SET
const DropdownElements = [
	<ChartIcon />,
	<BarsChartIcon />,
	<CandlestickChartIcon />,
];
const DropdownElementsTime = ['5c', '10c', '30c', '1m'];

const Modals = () => {
	// const [isOpen, setIsOpen] = useState(true);
	// const openModal = () => setIsOpen(!isOpen);
	return (
		<>
			<div style={{ padding: '50px' }}>
				<div style={{ display: 'flex' }}>
					<TabsBlock />
					<ChartSetItem
						opacity='.7'
						icon={<IndicatorsIcon />}
						title='Индикаторы'
					/>
					{/* prop iconArray - react el(svg) or text */}
					<ChartSetDropdown iconArray={DropdownElements} />
					<ChartSetDropdown iconArray={DropdownElementsTime} />
				</div>
				<ModalChangePassword />
			</div>
			{/* 6 types: open, lost, canceled, won, notOpen, refund */}
			{/* <TradeStatus
					type='lost'
					money={[52.27, 47]}
					time={['06:42:40', '06:39:40']}
				/> */}
			{/* <TradeButtons overlap='60.57' /> */}
		</>
	);
};

export default Modals;

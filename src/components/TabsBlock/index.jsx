import React, { useState } from 'react';
import { Tabs, Badge } from 'antd';
import { TabMoreIcon, TriangleIcon } from '../../assets/icons';
import { TabsElementsArr, activeColor } from './data';
import style from './index.module.scss';
import './index.scss';

const { TabPane } = Tabs;

const closeTabsWidth = 137;
const openTabsWidth = 350;

const TabsBlock = () => {
	const [activeKeyTab, setActiveKeyTab] = useState(99);
	const [wrapperWidth, setWrapperWidth] = useState(closeTabsWidth);
	const [isDisplayBtn, setDisplayBtn] = useState(false);

	const closeTabsContent = () => {
		setWrapperWidth(closeTabsWidth);
		setDisplayBtn(false);
	};
	const openTabsContent = (key) => {
		if (+key === TabsElementsArr.length) {
			setWrapperWidth(closeTabsWidth);
			setDisplayBtn(false);
			setActiveKeyTab(key);
		} else {
			setActiveKeyTab(key);
			setWrapperWidth(openTabsWidth);
			setDisplayBtn(true);
		}
	};
	return (
		<div className='tabs-wrapper' style={{ width: wrapperWidth }}>
			<Tabs
				tabPosition='left'
				className={style.Tabs}
				onTabClick={(key) => openTabsContent(key)}
			>
				<TabPane key={99}></TabPane>
				{TabsElementsArr.map((el, i, arr) => (
					<TabPane
						tab={
							<div className='tab-item'>
								<Badge count={el.count} className={style.Badge}>
									<div>{+i === +activeKeyTab ? el.iconActive : el.icon}</div>
								</Badge>
								<div>{el.title}</div>
							</div>
						}
						key={i}
					>
						{el.mainText}
					</TabPane>
				))}
				<TabPane
					tab={<div className='tabs-hr'></div>}
					key={TabsElementsArr.length}
				></TabPane>
				<TabPane
					tab={
						<div className='tab-item'>
							<div>
								{+activeKeyTab === TabsElementsArr.length + 1 ? (
									<TabMoreIcon color={activeColor} />
								) : (
									<TabMoreIcon />
								)}
							</div>
							<div>Еще</div>
						</div>
					}
					key={TabsElementsArr.length + 1}
				>
					Еще. . .
				</TabPane>
			</Tabs>
			{isDisplayBtn ? (
				<button className='tabs-wrapper__btn' onClick={closeTabsContent}>
					<TriangleIcon color='#2F364C' />
					<TriangleIcon color='#2F364C' />
				</button>
			) : null}
		</div>
	);
};
export default TabsBlock;

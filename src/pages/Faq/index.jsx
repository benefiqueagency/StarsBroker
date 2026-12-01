import React from 'react';
import { Collapse } from 'antd';
import { CaretRightOutlined } from '@ant-design/icons';
import  './index.scss';
import { PageLayout } from '../../layouts';
import { Row, Col } from 'antd';

const { Panel } = Collapse;

export const Faq = () => {

    let items = [
		{id: 1, title: 'Предоставляете ли вы демо-счет?', text: 'Вы получаете прибыль в случае, если ваш прогноз оправдался. '},
		{id: 2, title: 'При каких условиях сделка становится прибыльной?', text: 'Вы получаете прибыль в случае, если ваш прогноз оправдался. Например, вы сделали инвестицию на рост цены (открыли сделку Вверх), в таком случае на ваш счет будет зачислена прибыль если в момент закрытия сделки цена актива будет выше, чем при открытии сделки. Для инвестиций на понижение все наоборот – для получения прибыли нужно, чтобы к моменту истечения опциона цена была ниже уровня покупки.'},
		{id: 3, title: 'ПДолжен ли я подписывать какие-либо документы перед тем, как начинать торговлю?', text: 'Вы получаете прибыль в случае, если ваш прогноз оправдался. '},
		{id: 4, title: 'Каким образом можно связаться с поддержкой?', text: 'Вы получаете прибыль в случае, если ваш прогноз оправдался. '},
		{id: 5, title: 'Как можно зарегистрироваться?', text: 'Вы получаете прибыль в случае, если ваш прогноз оправдался. '},
		{id: 6, title: 'Нужно ли пополнять счет для того, чтобы зарегистрироваться?', text: 'Вы получаете прибыль в случае, если ваш прогноз оправдался. '},
		{id: 7, title: 'Какие доступны способы пополнения счета?', text: 'Вы получаете прибыль в случае, если ваш прогноз оправдался. '},
	];
    return (
        <PageLayout>
			<Row>
				<Col span={24}>
                <h1>F.A.Q</h1>
                {
                    items.map((item,index) => {
                        return  <Collapse
                            bordered={false}
                            defaultActiveKey={['0']}
                            expandIcon={({ isActive }) => <CaretRightOutlined rotate={isActive ? -90 : 0} />}
                            className="collapseWprapp"
                            expandIconPosition="right"
                        >
                        <Panel header={item.title} key={index} className="site-collapse-custom-panel">
                                {item.text}
                        </Panel>
                        </Collapse>
                 })
            }
				</Col>
			</Row>
		</PageLayout>
    );
}


export default Faq;
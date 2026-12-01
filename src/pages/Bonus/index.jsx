import React from 'react';
import { Button } from 'antd';
import './index.scss';
import { PageLayout } from '../../layouts';
import { Row, Col } from 'antd';

import bonusCard1 from '../../assets/img/bonus1.png';
import bonusCard2 from '../../assets/img/bonus2.png';
import bonusCard3 from '../../assets/img/bonus3.png';

export const Bonus = () => {
	return (
		<PageLayout>
			<div className='bonus-wrapper'>
				<Row className='row-width'>
					<Col span={24}>
						<h1 className='bonus-header'>Бонусы</h1>
					</Col>
				</Row>
				<Row justify='center' align='middle' className='row-width'>
					<Col sm={11}>
						<img
							className='bonus-img'
							src={bonusCard1}
							alt='SPRINGBONUS до 3-х раз!'
						/>
					</Col>
					<Col sm={13} xl={12}>
						<div className='bonus-info'>
							<h2 className='bonus-info__title'>SPRINGBONUS до 3-х раз!</h2>
							<ul className='bonus-info__description'>
								<li>
									Лови весеннюю волну "Springbonus" на 100% при депозите от
									100$.
								</li>
								<li>
									Держи промокод и создай себе весеннее настроение -
									"Springbonus" удвоит твой депозит!
								</li>
								<li>
									Лови весеннюю волну "Springbonus" на 100% при депозите от
									100$.
								</li>
							</ul>

							<Button type='primary' className='primary-btn'>
								Внести депозит
							</Button>
						</div>
					</Col>
				</Row>
				<Row
					justify='center'
					align='middle'
					className='row-width bonus-reverse'
				>
					<Col sm={13} xl={12}>
						<div className='bonus-info'>
							<h2 className='bonus-info__title'>SPRINGBONUS до 3-х раз!</h2>
							<ul className='bonus-info__description'>
								<li>
									Лови весеннюю волну "Springbonus" на 100% при депозите от
									100$.
								</li>
								<li>
									Держи промокод и создай себе весеннее настроение -
									"Springbonus" удвоит твой депозит!
								</li>
								<li>
									Лови весеннюю волну "Springbonus" на 100% при депозите от
									100$.
								</li>
							</ul>
							<Button type='primary' className='primary-btn'>
								Внести депозит
							</Button>
						</div>
					</Col>
					<Col sm={11}>
						<img
							className='bonus-img'
							src={bonusCard2}
							alt='SPRINGBONUS до 3-х раз!'
						/>
					</Col>
				</Row>
				<Row justify='center' align='middle' className='row-width'>
					<Col sm={11}>
						<img
							className='bonus-img'
							src={bonusCard3}
							alt='SPRINGBONUS до 3-х раз!'
						/>
					</Col>
					<Col sm={13} xl={12}>
						<div className='bonus-info'>
							<h2 className='bonus-info__title'>SPRINGBONUS до 3-х раз!</h2>
							<ul className='bonus-info__description'>
								<li>
									Лови весеннюю волну "Springbonus" на 100% при депозите от
									100$.
								</li>
								<li>
									Держи промокод и создай себе весеннее настроение -
									"Springbonus" удвоит твой депозит!
								</li>
								<li>
									Лови весеннюю волну "Springbonus" на 100% при депозите от
									100$.
								</li>
							</ul>

							<Button type='primary' className='primary-btn'>
								Внести депозит
							</Button>
						</div>
					</Col>
				</Row>
			</div>
		</PageLayout>
	);
};

export default Bonus;

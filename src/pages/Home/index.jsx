import React from 'react';
import TopBar from '../../layouts/Header';
import FooterBar from '../../layouts/Footer';
import { Row, Col, Button } from 'antd';
import './index.scss';
import pcImage from '../../assets/img/home.png';
import payments from '../../assets/img/payments.svg';
import homeBox1 from '../../assets/img/homeBox1.svg';
import homeBox2 from '../../assets/img/homeBox2.svg';
import homeBox3 from '../../assets/img/homeBox3.svg';
import moneybg from '../../assets/img/moneyBg.png';

const HomePage = () => {
	return (
		<div>
			<TopBar />
			<section className='home-section home-hero'>
				<Row justify='center' align='middle' gutter={[32, 32]}>
					<Col xs={24} lg={10}>
						<h1 className='hero__title'>Через трейдинг к звездам!</h1>
						<p className='hero__description'>
							Зарегистрируйтесь и получите 10 000 $ на демо-счет.
							Совершенствуйте навыки торговли на инновационной платформе Stars
							Binary.
						</p>
						<Button type='primary' className='start-trading primary-btn'>
							Начать торговлю
						</Button>

						<div className='payment-systems'>
							<img className='img-responsive' src={payments} alt='Payments' />
						</div>
					</Col>
					<Col xs={24} lg={14}>
						<img
							className='img-responsive'
							src={pcImage}
							alt='Через трейдинг к звездам!'
						/>
					</Col>
				</Row>
			</section>
			<section className='home-section'>
				<h2>3 простых шага!</h2>

				<Row gutter={[24, 24]}>
					<Col xs={24} md={8}>
						<div className='homeBox'>
							<img className='img-responsive' src={homeBox1} alt='Обучайтесь' />
							<h3>Обучайтесь</h3>
							<p>
								Выберите для себя лучшую торговую стратегию и получите до 92%
								прибыли за 60 секунд!
							</p>
						</div>
					</Col>
					<Col xs={24} md={8}>
						<div className='homeBox'>
							<img
								className='img-responsive'
								src={homeBox2}
								alt='Тренируйтесь'
							/>
							<h3>Тренируйтесь</h3>
							<p>
								Вы всегда можете совершенствовать навыки торговли на Учебном
								счете. Когда будете готовы, переходите на реальный счет.
							</p>
						</div>
					</Col>
					<Col xs={24} md={8}>
						<div className='homeBox'>
							<img
								className='img-responsive'
								src={homeBox3}
								alt='Зарабатывайте'
							/>
							<h3>Зарабатывайте!</h3>
							<p>
								На платформе Stars Binary вы сможете зарабатывать в любое время
								и в любом месте.
							</p>
						</div>
					</Col>
				</Row>
				<div className='home-cta'>
					<Button type='primary' className='start-trading primary-btn'>
						Начать торговлю
					</Button>
				</div>
			</section>
			{/* <section style={{ padding: '0 235px' }}>

		<h2><span className="text-green">STARS Broker</span> это всегда просто и выгодно!</h2>

	</section> */}

			<section
				className='home-section moneyBg-section'
				style={{ backgroundImage: `url(${moneybg})` }}
			>
				<img
					className='img-responsive'
					src={pcImage}
					alt='Через трейдинг к звездам!'
				/>
				<h2>Попробуйте прямо сейчас!</h2>
				<p>
					Даже самые успешные инвесторы когда-то были новичками. Правильный
					старт даст вам быстрее узнать все секреты финансовых рынков.
				</p>
				<div className='home-cta'>
					<Button type='primary' className='start-trading primary-btn'>
						Начать торговлю
					</Button>
				</div>
			</section>
			<FooterBar />
		</div>
	);
};

export default HomePage;

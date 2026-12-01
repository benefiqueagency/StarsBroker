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
import { FormattedMessage, useIntl } from 'react-intl';
import { useHistory, useLocation } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider';

const T = (id) => <FormattedMessage id={id} />;

const HomePage = () => {
	const intl = useIntl();
	const history = useHistory();
	const location = useLocation();
	const { user } = useAuth();
	const start = () =>
		user ? history.push('/personal') : history.push({ pathname: '/register', state: { background: location } });
	const cta = (
		<Button type='primary' className='start-trading primary-btn' onClick={start}>
			{T('home.cta')}
		</Button>
	);
	const alt = (id) => intl.formatMessage({ id });

	return (
		<div>
			<TopBar />
			<section className='home-section home-hero'>
				<Row justify='center' align='middle' gutter={[32, 32]}>
					<Col xs={24} lg={10}>
						<h1 className='hero__title'>{T('home.hero.title')}</h1>
						<p className='hero__description'>{T('home.hero.text')}</p>
{cta}

						<div className='payment-systems'>
							<img className='img-responsive' src={payments} alt='Payments' />
						</div>
					</Col>
					<Col xs={24} lg={14}>
						<img
							className='img-responsive'
							src={pcImage}
							alt={alt('home.hero.title')}
						/>
					</Col>
				</Row>
			</section>
			<section className='home-section'>
				<h2>{T('home.steps.title')}</h2>

				<Row gutter={[24, 24]}>
					<Col xs={24} md={8}>
						<div className='homeBox'>
							<img className='img-responsive' src={homeBox1} alt={alt('home.step1.title')} />
							<h3>{T('home.step1.title')}</h3>
							<p>{T('home.step1.text')}</p>
						</div>
					</Col>
					<Col xs={24} md={8}>
						<div className='homeBox'>
							<img
								className='img-responsive'
								src={homeBox2}
								alt={alt('home.step2.title')}
							/>
							<h3>{T('home.step2.title')}</h3>
							<p>{T('home.step2.text')}</p>
						</div>
					</Col>
					<Col xs={24} md={8}>
						<div className='homeBox'>
							<img
								className='img-responsive'
								src={homeBox3}
								alt={alt('home.step3.title')}
							/>
							<h3>{T('home.step3.title')}</h3>
							<p>{T('home.step3.text')}</p>
						</div>
					</Col>
				</Row>
				<div className='home-cta'>
{cta}
				</div>
			</section>
			<section
				className='home-section moneyBg-section'
				style={{ backgroundImage: `url(${moneybg})` }}
			>
				<img
					className='img-responsive'
					src={pcImage}
					alt={alt('home.hero.title')}
				/>
				<h2>{T('home.try.title')}</h2>
				<p>{T('home.try.text')}</p>
				<div className='home-cta'>
{cta}
				</div>
			</section>
			<FooterBar />
		</div>
	);
};

export default HomePage;

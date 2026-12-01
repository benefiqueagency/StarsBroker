import React from 'react';
import TopBar from '../../layouts/Header';
import FooterBar from '../../layouts/Footer';
import { Row, Col, Button } from 'antd';
import './index.scss';
import terminal from '../../assets/img/terminal.jpg';
import homeBox1 from '../../assets/img/homeBox1.svg';
import homeBox2 from '../../assets/img/homeBox2.svg';
import homeBox3 from '../../assets/img/homeBox3.svg';
import moneybg from '../../assets/img/moneyBg.png';
import { FormattedMessage, useIntl } from 'react-intl';
import { useHistory, useLocation } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider';

const T = (id) => <FormattedMessage id={id} />;

const TRUST = [
	['home.trust.demoValue', 'home.trust.demo'],
	['$1', 'home.trust.min'],
	['home.trust.timeValue', 'home.trust.time'],
	['home.trust.payoutValue', 'home.trust.payout'],
];

const HomePage = () => {
	const intl = useIntl();
	const history = useHistory();
	const location = useLocation();
	const { user } = useAuth();
	const start = () =>
		user ? history.push('/trade') : history.push({ pathname: '/register', state: { background: location } });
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
						<ul className='trust'>
							{TRUST.map(([value, label]) => (
								<li key={label}>
									<b>{value.startsWith('home.') ? T(value) : value}</b>
									<span>{T(label)}</span>
								</li>
							))}
						</ul>
					</Col>
					<Col xs={24} lg={14}>
						<div className='device'>
							<img src={terminal} alt={alt('home.hero.title')} width='1440' height='860' />
						</div>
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
				<div className='device device--small'>
					<img src={terminal} alt={alt('home.try.title')} width='1440' height='860' loading='lazy' />
				</div>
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

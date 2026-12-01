import React, { useState } from 'react';
import { Layout, Menu } from 'antd';
import Pay from '../../assets/img/pay.png';

import AgreeBoxModal from '../../components/AgreeBoxModal';

import styles from './index.module.scss';
import { FacebookIcon, InstagramIcon, YoutubeIcon } from '../../assets/icons';

const { Footer } = Layout;

const FooterBar = ({ props }) => {
	const [modal, setModal] = useState({
		showModal: false,
		title: '',
	});

	return (
		<Footer className={styles.Footer}>
			<div className={styles.IconsContainer}>
				<div onClick={() => window.open('#')}>
					<YoutubeIcon />
				</div>
				<div style={{ marginLeft: 8 }} onClick={() => window.open('#')}>
					<FacebookIcon />
				</div>
				<div style={{ marginLeft: 8 }} onClick={() => window.open('#')}>
					<InstagramIcon />
				</div>
			</div>
			<div
				style={{
					marginTop: 36,
					textAlign: 'center',
					width: 720,
				}}
			>
				Мы никогда не названиваем нашим клиентам. Если вам нужна помощь, то вы
				всегда можете написать в чат поддержки или на наш адрес электронной
				почты{' '}
				<span
					style={{ color: '#83F6B1', cursor: 'pointer' }}
					onClick={() => window.open('mailto:help@starsbinary.com')}
				>
					help@starsbinary.com
				</span>
			</div>
			<div style={{ marginTop: 40 }}>
				<Menu mode='horizontal' className={styles.FooterMenu}>
					<Menu.Item
						key='1'
						className={styles.MenuItem}
						onClick={() =>
							setModal({ showModal: true, title: 'Договор публичной оферты' })
						}
					>
						Договор публичной оферты
					</Menu.Item>
					<Menu.Item
						key='2'
						className={styles.MenuItem}
						onClick={() =>
							setModal({
								showModal: true,
								title: 'Политика конфиденциальности',
							})
						}
					>
						Политика конфиденциальности
					</Menu.Item>
					<Menu.Item
						key='3'
						className={styles.MenuItem}
						onClick={() =>
							setModal({ showModal: true, title: 'Предупреждение о риске' })
						}
					>
						Предупреждение о риске
					</Menu.Item>
					<Menu.Item
						key='4'
						className={styles.MenuItem}
						onClick={() =>
							setModal({ showModal: true, title: 'Партнерская программа' })
						}
					>
						Партнерская программа
					</Menu.Item>
				</Menu>
			</div>
			<div
				style={{
					height: 1,
					background: 'rgb(102 106 114)',
					width: '107.5%',
					marginTop: 50,
				}}
			/>
			<div style={{ marginTop: 31, marginBottom: 41 }}>
				<img src={Pay} alt='pay' />
			</div>
			<div style={{ textAlign: 'center' }}>
				Торговля бинарными опционами подходит не для всех инвесторов и влечет за
				собой определенные риски для вашего капитала. Перед началом торговли вы
				должны определить свои торговые задачи, оценить уровень своей
				подготовки, а также тщательно продумать управление капиталом и рисками.
				Брокер бинарных опционов Stars Binary предлагает свои услуги только
				пользователям тех стран, где нет ограничений, связанных с торговлей на
				финансовых рынках через сеть Интернет. Мы рекомендуем внимательно
				прочитать представленные на сайте документы при необходимости получения
				дополнительной информации.
			</div>
			<AgreeBoxModal
				showModal={modal.showModal}
				title={modal.title}
				onCancel={() => setModal({ title: '', showModal: false })}
			/>
		</Footer>
	);
};

export default FooterBar;

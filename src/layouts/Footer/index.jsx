import React, { useState } from 'react';
import { Layout } from 'antd';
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
			<div className={styles.Notice}>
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
			<nav className={styles.FooterLinks}>
				<button
					type='button'
					className={styles.FooterLink}
					onClick={() => setModal({ showModal: true, title: 'Договор публичной оферты' })}
				>
					Договор публичной оферты
				</button>
				<button
					type='button'
					className={styles.FooterLink}
					onClick={() => setModal({ showModal: true, title: 'Политика конфиденциальности' })}
				>
					Политика конфиденциальности
				</button>
				<button
					type='button'
					className={styles.FooterLink}
					onClick={() => setModal({ showModal: true, title: 'Предупреждение о риске' })}
				>
					Предупреждение о риске
				</button>
				<button
					type='button'
					className={styles.FooterLink}
					onClick={() => setModal({ showModal: true, title: 'Партнерская программа' })}
				>
					Партнерская программа
				</button>
			</nav>
			<div className={styles.Divider} />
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

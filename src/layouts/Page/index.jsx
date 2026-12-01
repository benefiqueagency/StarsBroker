import { Layout } from 'antd';
import TopBar from '../Header';
import FooterBar from '../Footer';

import styles from './index.module.scss';

const { Content } = Layout;

const Page = ({ children }) => {
	return (
		<Layout className={styles.MainLayout}>
			<TopBar />
			<Content>
				<Layout className={styles.SecondLayout}>
					<Content>{children}</Content>
				</Layout>
			</Content>
			<FooterBar />
		</Layout>
	);
};

export default Page;

import { ApolloClient, ApolloLink, InMemoryCache } from '@apollo/client';
import { createUploadLink } from 'apollo-upload-client';
import errorLink from './additional/errorLink';
import { BASE_URL } from '../constants';

const httpLink = createUploadLink({ uri: BASE_URL });

const link = ApolloLink.from([errorLink, httpLink]);
const cache = new InMemoryCache();

export default new ApolloClient({
	link,
	cache,
});

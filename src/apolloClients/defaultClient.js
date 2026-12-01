import ApolloClient from 'apollo-client';
import { ApolloLink } from 'apollo-link';
import { createUploadLink } from 'apollo-upload-client';
import errorLink from './additional/errorLink';
import { BASE_URL } from '../constants';
import { InMemoryCache } from 'apollo-cache-inmemory';

const httpLink = new createUploadLink({ uri: BASE_URL });

const link = ApolloLink.from([errorLink, httpLink]);
const cache = new InMemoryCache();

export default new ApolloClient({
	link,
	cache,
});

import { ApolloClient, ApolloLink, InMemoryCache } from '@apollo/client';
import { createUploadLink } from 'apollo-upload-client';
import errorLink from './additional/errorLink';
import { FOUR_THOUSAND_ONE } from '../constants';

const httpLink = createUploadLink({ uri: FOUR_THOUSAND_ONE });

const link = ApolloLink.from([errorLink, httpLink]);
const cache = new InMemoryCache();

export default new ApolloClient({
	link,
	cache,
});

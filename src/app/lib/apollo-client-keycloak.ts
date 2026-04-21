import { ApolloClient, InMemoryCache, createHttpLink, split } from '@apollo/client/core';
import { setContext } from '@apollo/client/link/context';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { getMainDefinition } from '@apollo/client/utilities';
import { createClient } from 'graphql-ws';
import { keycloak } from '../config/keycloak';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/graphql';
const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:4000/graphql';

const httpLink = createHttpLink({
  uri: apiUrl,
});

const authLink = setContext(async (_, { headers }) => {
  try {
    await keycloak.updateToken(30);
  } catch (error) {
    console.error('Failed to refresh token', error);
  }

  const token = keycloak.token;

  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
    },
  };
});

let wsLink: GraphQLWsLink | null = null;

if (typeof window !== 'undefined') {
  wsLink = new GraphQLWsLink(
    createClient({
      url: wsUrl,
      connectionParams: async () => {
        try {
          await keycloak.updateToken(30);
        } catch (error) {
          console.error('Failed to refresh token for WebSocket', error);
        }

        const token = keycloak.token;
        return {
          authorization: token ? `Bearer ${token}` : '',
        };
      },
    })
  );
}

const splitLink = wsLink
  ? split(
      ({ query }) => {
        const definition = getMainDefinition(query);
        return definition.kind === 'OperationDefinition' && definition.operation === 'subscription';
      },
      wsLink,
      authLink.concat(httpLink)
    )
  : authLink.concat(httpLink);

export const client = new ApolloClient({
  link: splitLink,
  cache: new InMemoryCache(),
});

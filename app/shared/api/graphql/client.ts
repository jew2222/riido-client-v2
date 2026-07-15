import { GraphQLClient } from 'graphql-request';

export interface GraphQLClientConfig {
  endpoint: string;
  headers?: HeadersInit;
}

export function createGraphQLClient({
  endpoint,
  headers,
}: GraphQLClientConfig) {
  return new GraphQLClient(endpoint, { headers });
}

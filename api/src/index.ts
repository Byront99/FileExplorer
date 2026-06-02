import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import express from 'express';
import cors from 'cors';
import { typeDefs } from './schema/index';
import { resolvers } from './resolvers/filesystem';

async function main() {
  const app = express();
  const server = new ApolloServer({ typeDefs, resolvers });

  await server.start();

  app.use(
    '/graphql',
    cors<cors.CorsRequest>(),
    express.json(),
    expressMiddleware(server),
  );

  const port = Number(process.env.PORT ?? 4000);
  app.listen(port, () => console.log(`GraphQL API ready at http://localhost:${port}/graphql`));
}

main().catch(console.error);

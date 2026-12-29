import fp from 'fastify-plugin';
import mongoose, { type Connection } from 'mongoose';

declare module 'fastify' {
  interface FastifyInstance { db: Connection }
}

export const databasePlugin = fp<{ uri: string; production: boolean }>(async (app, options) => {
  const connection = mongoose.createConnection(options.uri, {
    serverSelectionTimeoutMS: 5000,
    maxPoolSize: 10,
    autoIndex: !options.production,
    bufferCommands: false,
  });
  // Register cleanup before awaiting connection startup.
  app.addHook('onClose', async () => { await connection.close(); });
  await connection.asPromise();
  app.decorate('db', connection);
}, { name: 'database' });

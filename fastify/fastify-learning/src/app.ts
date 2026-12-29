import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import type { AppConfig } from './config/env.js';
import { installErrorHandler } from './lib/error-handler.js';
import { databasePlugin } from './plugins/database.js';
import { createProductModel } from './modules/products/product.model.js';
import { createProductRepository, type ProductRepository } from './modules/products/product.repository.js';
import { productRoutes } from './modules/products/product.routes.js';

// Injecting a repository lets HTTP tests exercise routes without a live database.
export async function buildApp(config: AppConfig, repository?: ProductRepository) {
  const app = Fastify({
    logger: config.nodeEnv === 'test' ? false : {
      level: config.logLevel,
      redact: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]'],
    },
    bodyLimit: 1024 * 1024,
    ajv: { customOptions: { removeAdditional: false } },
  });
  installErrorHandler(app);
  try {
    await app.register(helmet);
    await app.register(cors, { origin: config.corsOrigin });
    await app.register(cookie);
    await app.register(rateLimit, { max: 100, timeWindow: '1 minute' });
    // Dynamic OpenAPI generation must be registered before the routes.
    await app.register(swagger, { openapi: { info: { title: 'Learning products API', version: '1.0.0' } } });
    if (config.nodeEnv !== 'production') await app.register(swaggerUi, { routePrefix: '/reference' });
    if (!repository) {
      await app.register(databasePlugin, { uri: config.mongoUri, production: config.nodeEnv === 'production' });
      repository = createProductRepository(createProductModel(app.db));
    }
    app.get('/health/live', async () => ({ status: 'ok' }));
    app.get('/health/ready', async (_request, reply) => {
      if (!app.hasDecorator('db')) return { status: 'ok', mode: 'test-repository' };
      try {
        await app.db.db!.command({ ping: 1 }, { timeoutMS: 1000 });
        return { status: 'ok' };
      } catch { return reply.code(503).send({ status: 'unavailable' }); }
    });
    await app.register(productRoutes, { prefix: '/api/products', repository });
    return app;
  } catch (error) {
    await app.close();
    throw error;
  }
}

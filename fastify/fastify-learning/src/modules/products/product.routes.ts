import type { JsonSchemaToTsProvider } from '@fastify/type-provider-json-schema-to-ts';
import type { FastifyPluginAsync } from 'fastify';
import type { ProductRepository } from './product.repository.js';
import {
  createProductSchema,
  idSchema,
  listProductsSchema,
  listResponseSchema,
  productResponseSchema,
  updateProductSchema,
} from './product.schemas.js';
import { createProductService } from './product.service.js';

export const productRoutes: FastifyPluginAsync<{ repository: ProductRepository }> = async (
  instance,
  options
) => {
  const app = instance.withTypeProvider<JsonSchemaToTsProvider>();
  const service = createProductService(options.repository);
  app.post(
    '/',
    { schema: { tags: ['products'], body: createProductSchema, response: { 201: productResponseSchema } } },
    async (request, reply) => {
      const product = await service.create(request.body);
      return reply.code(201).header('location', `/api/products/${product.id}`).send(product);
    }
  );
  app.get(
    '/',
    {
      schema: { tags: ['products'], querystring: listProductsSchema, response: { 200: listResponseSchema } },
    },
    async (request) => service.list(request.query)
  );
  app.get(
    '/:id',
    { schema: { tags: ['products'], params: idSchema, response: { 200: productResponseSchema } } },
    async (request) => service.find(request.params.id)
  );
  app.patch(
    '/:id',
    {
      schema: {
        tags: ['products'],
        params: idSchema,
        body: updateProductSchema,
        response: { 200: productResponseSchema },
      },
    },
    async (request) => service.update(request.params.id, request.body)
  );
  app.delete('/:id', { schema: { tags: ['products'], params: idSchema } }, async (request, reply) => {
    await service.delete(request.params.id);
    return reply.code(204).send();
  });
};

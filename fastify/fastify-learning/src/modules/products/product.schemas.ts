import type { FromSchema } from 'json-schema-to-ts';

const fields = {
  name: { type: 'string', minLength: 1, maxLength: 120, pattern: '\\S' },
  price: { type: 'number', minimum: 0, maximum: 10000000 },
  category: { type: 'string', enum: ['books', 'electronics', 'other'] },
  inStock: { type: 'boolean' },
} as const;
export const createProductSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['name', 'price', 'category', 'inStock'],
  properties: fields,
} as const;
export const updateProductSchema = {
  type: 'object',
  additionalProperties: false,
  minProperties: 1,
  properties: fields,
} as const;
export const idSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['id'],
  properties: { id: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' } },
} as const;
export const listProductsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    page: { type: 'integer', minimum: 1, maximum: 1000, default: 1 },
    limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
    sortBy: { type: 'string', enum: ['createdAt', 'price', 'name'], default: 'createdAt' },
    order: { type: 'string', enum: ['asc', 'desc'], default: 'desc' },
    category: fields.category,
    inStock: fields.inStock,
    minPrice: { type: 'number', minimum: 0 },
    maxPrice: { type: 'number', minimum: 0 },
    q: { type: 'string', minLength: 1, maxLength: 80 },
  },
} as const;
export const productResponseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['id', 'name', 'price', 'category', 'inStock', 'createdAt', 'updatedAt'],
  properties: {
    id: { type: 'string' },
    ...fields,
    createdAt: { type: 'string' },
    updatedAt: { type: 'string' },
  },
} as const;
export const listResponseSchema = {
  type: 'object',
  required: ['data', 'meta'],
  properties: {
    data: { type: 'array', items: productResponseSchema },
    meta: {
      type: 'object',
      required: ['page', 'limit', 'total', 'pages'],
      properties: {
        page: { type: 'integer' },
        limit: { type: 'integer' },
        total: { type: 'integer' },
        pages: { type: 'integer' },
      },
    },
  },
} as const;
export type CreateProduct = FromSchema<typeof createProductSchema>;
export type UpdateProduct = FromSchema<typeof updateProductSchema>;
export type ListProducts = FromSchema<typeof listProductsSchema>;
export type ProductDto = FromSchema<typeof productResponseSchema>;

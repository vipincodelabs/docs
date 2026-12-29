import type { Types } from 'mongoose';
import { createProductModel, type ProductRecord } from './product.model.js';
import type { CreateProduct, ListProducts, ProductDto, UpdateProduct } from './product.schemas.js';

export type ProductList = {
  data: ProductDto[];
  meta: { page: number; limit: number; total: number; pages: number };
};
export interface ProductRepository {
  create(input: CreateProduct): Promise<ProductDto>;
  list(query: ListProducts): Promise<ProductList>;
  find(id: string): Promise<ProductDto | null>;
  update(id: string, input: UpdateProduct): Promise<ProductDto | null>;
  delete(id: string): Promise<boolean>;
}
function toDto(row: ProductRecord & { _id: Types.ObjectId }): ProductDto {
  return {
    id: row._id.toString(),
    name: row.name,
    price: row.price,
    category: row.category,
    inStock: row.inStock,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
export function createProductRepository(model: ReturnType<typeof createProductModel>): ProductRepository {
  return {
    async create(input) {
      return toDto(await model.create(input));
    },
    async list(query) {
      const { page = 1, limit = 20, sortBy = 'createdAt', order = 'desc' } = query;
      // Build every predicate ourselves. Never pass request.query to MongoDB.
      const filter: Record<string, unknown> = {};
      if (query.category !== undefined) filter.category = query.category;
      if (query.inStock !== undefined) filter.inStock = query.inStock;
      if (query.minPrice !== undefined || query.maxPrice !== undefined) {
        filter.price = {
          ...(query.minPrice !== undefined ? { $gte: query.minPrice } : {}),
          ...(query.maxPrice !== undefined ? { $lte: query.maxPrice } : {}),
        };
      }
      if (query.q) {
        // Treat search as literal text, not a client-supplied regular expression.
        filter.name = { $regex: query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
      }
      const direction = order === 'asc' ? 1 : -1;
      const [rows, total] = await Promise.all([
        model
          .find(filter)
          .sort({ [sortBy]: direction, _id: direction })
          .skip((page - 1) * limit)
          .limit(limit)
          .maxTimeMS(2000)
          .lean()
          .exec(),
        model.countDocuments(filter).maxTimeMS(2000).exec(),
      ]);
      return { data: rows.map(toDto), meta: { page, limit, total, pages: Math.ceil(total / limit) } };
    },
    async find(id) {
      const row = await model.findById(id).lean().exec();
      return row ? toDto(row) : null;
    },
    async update(id, input) {
      const row = await model
        .findByIdAndUpdate(
          id,
          { $set: input },
          {
            returnDocument: 'after',
            runValidators: true,
          }
        )
        .lean()
        .exec();
      return row ? toDto(row) : null;
    },
    async delete(id) {
      return (await model.deleteOne({ _id: id }).exec()).deletedCount === 1;
    },
  };
}

import { AppError } from '../../lib/app-error.js';
import type { ProductRepository } from './product.repository.js';
import type { CreateProduct, ListProducts, UpdateProduct } from './product.schemas.js';

export function createProductService(repository: ProductRepository) {
  function cleanName<T extends { name?: string }>(input: T): T {
    if (input.name === undefined) return input;
    const name = input.name.trim();
    if (!name) throw new AppError(400, 'Name cannot be blank');
    return { ...input, name };
  }
  return {
    create: (input: CreateProduct) => repository.create(cleanName(input)),
    list(query: ListProducts) {
      if (query.minPrice !== undefined && query.maxPrice !== undefined && query.minPrice > query.maxPrice) {
        throw new AppError(400, 'minPrice cannot exceed maxPrice');
      }
      return repository.list(query);
    },
    async find(id: string) {
      const product = await repository.find(id);
      if (!product) throw new AppError(404, 'Product not found');
      return product;
    },
    async update(id: string, input: UpdateProduct) {
      const product = await repository.update(id, cleanName(input));
      if (!product) throw new AppError(404, 'Product not found');
      return product;
    },
    async delete(id: string) {
      if (!(await repository.delete(id))) throw new AppError(404, 'Product not found');
    },
  };
}

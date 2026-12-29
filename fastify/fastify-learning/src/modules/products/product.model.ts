import { Schema, type Connection, type InferSchemaType } from 'mongoose';

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
    price: { type: Number, required: true, min: 0, max: 10000000 },
    category: { type: String, required: true, enum: ['books', 'electronics', 'other'] },
    inStock: { type: Boolean, required: true },
  },
  { timestamps: true, strict: 'throw' }
);
productSchema.index({ createdAt: -1, _id: -1 });
productSchema.index({ category: 1, price: 1, _id: 1 });
export type ProductRecord = InferSchemaType<typeof productSchema>;
export function createProductModel(connection: Connection) {
  return connection.model('Product', productSchema);
}

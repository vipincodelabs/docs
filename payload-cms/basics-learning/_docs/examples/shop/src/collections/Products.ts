import { revalidatePath } from 'next/cache'
import { type Access, type CollectionConfig, Forbidden } from 'payload'

import { can, requires } from '../access/permissions'
import { slugField } from '../lib/slug'

const readProducts: Access = async ({ req }) => {
  if (await can(req, 'products:write')) return true
  return { _status: { equals: 'published' } }
}

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'title',
    group: 'Shop',
    defaultColumns: ['title', 'price', 'category', '_status'],
  },
  versions: { drafts: true },
  access: {
    read: readProducts,
    readVersions: requires('products:write'),
    create: requires('products:write'),
    // Without `products:publish`, live products are out of reach.
    update: async ({ req }) => {
      if (!(await can(req, 'products:write'))) return false
      if (await can(req, 'products:publish')) return true
      return { _status: { equals: 'draft' } }
    },
    delete: requires('products:publish'),
  },
  hooks: {
    // The rule above checks the OLD status. This checks the NEW one, for create, update,
    // bulk update, duplicate and version restore. System code without a user may publish.
    beforeChange: [
      async ({ data, req }) => {
        if (data._status === 'published' && req.user && !(await can(req, 'products:publish'))) {
          throw new Forbidden(req.t)
        }
        return data
      },
    ],
    afterChange: [
      ({ doc, req }) => {
        if (!req.context.skipRevalidate) revalidatePath('/', 'layout')
        return doc
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 120 },
    slugField('title'),
    { name: 'summary', type: 'textarea', maxLength: 300 },
    { name: 'description', type: 'richText' },
    {
      name: 'price',
      type: 'number',
      required: true,
      min: 50,
      admin: { description: 'In the smallest unit: 1999 means $19.99.' },
      validate: (value: null | number | undefined) =>
        Number.isInteger(value) && value! >= 50 ? true : 'Use a whole number of cents, 50 or more.',
    },
    { name: 'category', type: 'relationship', relationTo: 'categories', index: true },
    { name: 'images', type: 'upload', relationTo: 'media', hasMany: true },
    { name: 'stock', type: 'join', collection: 'inventory', on: 'product' },
  ],
}

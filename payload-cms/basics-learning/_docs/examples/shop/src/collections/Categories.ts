import type { CollectionConfig } from 'payload'

import { anyone, requires } from '../access/permissions'
import { slugField } from '../lib/slug'

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: { useAsTitle: 'name', group: 'Shop' },
  access: {
    read: anyone,
    create: requires('products:write'),
    update: requires('products:write'),
    delete: requires('products:write'),
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    // A virtual list of products pointing here. Nothing is stored on the category.
    { name: 'products', type: 'join', collection: 'products', on: 'category' },
  ],
}

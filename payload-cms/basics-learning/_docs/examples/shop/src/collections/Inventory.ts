import type { CollectionConfig } from 'payload'

import { requires } from '../access/permissions'

// Stock lives outside Products because Products has drafts: publishing an old draft
// must never bring back an old stock number.
export const Inventory: CollectionConfig = {
  slug: 'inventory',
  labels: { singular: 'Stock level', plural: 'Stock levels' },
  admin: { useAsTitle: 'product', group: 'Shop', defaultColumns: ['product', 'quantity'] },
  access: {
    read: requires('inventory:write'),
    create: requires('inventory:write'),
    update: requires('inventory:write'),
    delete: requires('inventory:write'),
  },
  fields: [
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      required: true,
      unique: true,
    },
    { name: 'quantity', type: 'number', required: true, min: 0, defaultValue: 0 },
  ],
}

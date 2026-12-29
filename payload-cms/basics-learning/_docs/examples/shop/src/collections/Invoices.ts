import type { CollectionConfig } from 'payload'

import { requires, requiresOrOwner } from '../access/permissions'

// Private files. Downloads go through Payload, which checks `read` first.
export const Invoices: CollectionConfig = {
  slug: 'invoices',
  admin: { group: 'Shop', defaultColumns: ['filename', 'customer', 'order'] },
  access: {
    read: requiresOrOwner('orders:read', 'customer'),
    create: requires('orders:update'),
    update: requires('orders:update'),
    delete: requires('orders:update'),
  },
  upload: { mimeTypes: ['application/pdf'] },
  fields: [
    { name: 'customer', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'order', type: 'relationship', relationTo: 'orders' },
  ],
}

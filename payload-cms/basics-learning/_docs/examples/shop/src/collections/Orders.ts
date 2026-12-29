import type { CollectionConfig } from 'payload'

import { nobody, requires, requiresOrOwner } from '../access/permissions'

const readOnly = { create: () => false, update: () => false }

export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: {
    useAsTitle: 'id',
    group: 'Shop',
    defaultColumns: ['id', 'customer', 'total', 'status', 'createdAt'],
  },
  access: {
    read: requiresOrOwner('orders:read', 'customer'),
    create: nobody, // only the checkout endpoint creates orders
    update: requires('orders:update'),
    delete: nobody, // orders are financial records
  },
  fields: [
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: ['pending', 'paid', 'needs-attention', 'cancelled'],
      access: readOnly, // payment status comes from Stripe, never from a form
    },
    {
      name: 'fulfilment',
      type: 'select',
      defaultValue: 'unfulfilled',
      options: ['unfulfilled', 'shipped', 'delivered'],
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
      access: readOnly,
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      access: readOnly,
      fields: [
        { name: 'product', type: 'relationship', relationTo: 'products', required: true },
        // Copies, so an old order keeps its price after the product changes.
        { name: 'title', type: 'text', required: true },
        { name: 'unitPrice', type: 'number', required: true },
        { name: 'quantity', type: 'number', required: true },
      ],
    },
    { name: 'total', type: 'number', required: true, access: readOnly },
    { name: 'currency', type: 'text', required: true, access: readOnly },
    { name: 'stripeSessionId', type: 'text', unique: true, access: readOnly },
    { name: 'paidAt', type: 'date', access: readOnly },
  ],
}

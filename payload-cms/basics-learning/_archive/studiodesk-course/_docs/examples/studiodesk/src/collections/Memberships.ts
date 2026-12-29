import type { CollectionConfig } from 'payload'
import { actor, adminOnly } from '../access/policy'

export const Memberships: CollectionConfig = {
  slug: 'memberships',
  indexes: [{ fields: ['account', 'user'], unique: true }],
  access: {
    create: adminOnly,
    read: async ({ req }) => {
      const user = await actor(req)
      if (!user) return false
      if (user.role === 'admin') return true
      return { user: { equals: user.id } }
    },
    update: adminOnly,
    delete: adminOnly,
  },
  fields: [
    { name: 'account', type: 'relationship', relationTo: 'accounts', required: true, index: true },
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'role', type: 'select', options: ['manager', 'editor', 'viewer'], required: true, defaultValue: 'viewer' },
    { name: 'active', type: 'checkbox', required: true, defaultValue: true },
  ],
}

import type { CollectionConfig } from 'payload'
import { accountIDs, adminOnly, isAdmin } from '../access/policy'

export const Accounts: CollectionConfig = {
  slug: 'accounts',
  admin: { useAsTitle: 'name' },
  access: {
    create: adminOnly,
    read: async ({ req }) => {
      if (await isAdmin(req)) return true
      const ids = await accountIDs(req, ['manager', 'editor', 'viewer'])
      return ids.length ? { id: { in: ids } } : false
    },
    update: adminOnly,
    delete: () => false,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true },
  ],
}

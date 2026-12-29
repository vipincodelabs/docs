import type { CollectionConfig } from 'payload'

import { adminOnly, PERMISSIONS } from '../access/permissions'

export const Roles: CollectionConfig = {
  slug: 'roles',
  admin: { useAsTitle: 'name', group: 'People', defaultColumns: ['name', 'permissions'] },
  // Whoever edits a role can grant themselves anything, so only admins may touch it.
  access: { create: adminOnly, read: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    { name: 'name', type: 'text', required: true, unique: true },
    {
      name: 'permissions',
      type: 'select',
      hasMany: true,
      required: true,
      options: PERMISSIONS.map((value) => ({ label: value, value })),
    },
  ],
}

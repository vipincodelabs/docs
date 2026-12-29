import { APIError, type CollectionConfig } from 'payload'

import { adminOnly, adminOnlyField, anyone, getActor, requiresOrOwner } from '../access/permissions'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    tokenExpiration: 60 * 60 * 2, // seconds
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000, // milliseconds
    cookies: { secure: process.env.NODE_ENV === 'production', sameSite: 'Lax' },
  },
  admin: { useAsTitle: 'email', group: 'People', defaultColumns: ['email', 'type', 'active'] },
  access: {
    // Who may open /admin. Customers have accounts but never see the dashboard.
    admin: async ({ req }) => {
      const actor = await getActor(req)
      return actor !== null && actor.type !== 'customer'
    },
    create: anyone, // public sign-up; the fields below stop self-promotion
    read: requiresOrOwner('customers:read', 'id'),
    update: async ({ req }) => {
      const actor = await getActor(req)
      if (!actor) return false
      return actor.type === 'admin' ? true : { id: { equals: actor.id } }
    },
    delete: adminOnly,
    unlock: adminOnly,
  },
  hooks: {
    beforeLogin: [
      ({ user }) => {
        if (!user.active) throw new APIError('This account is disabled.', 403, undefined, true)
        return user
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'type',
      type: 'select',
      required: true,
      defaultValue: 'customer',
      options: ['admin', 'staff', 'customer'],
      access: { create: adminOnlyField, update: adminOnlyField },
    },
    {
      name: 'staffRoles',
      type: 'relationship',
      relationTo: 'roles',
      hasMany: true,
      access: { create: adminOnlyField, update: adminOnlyField },
      admin: { condition: (data) => data?.type === 'staff' },
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      access: { create: adminOnlyField, update: adminOnlyField },
    },
  ],
}

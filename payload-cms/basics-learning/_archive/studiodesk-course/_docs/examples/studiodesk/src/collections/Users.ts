import { APIError, type CollectionConfig } from 'payload'
import { adminField, adminOnly, adminOrSelf } from '../access/policy'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    useSessions: true,
    tokenExpiration: 60 * 60,
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    cookies: { secure: process.env.NODE_ENV === 'production', sameSite: 'Lax' },
    // Enable verify: true only after configuring working email delivery.
  },
  admin: { useAsTitle: 'email' },
  hooks: {
    beforeLogin: [({ user }) => {
      if (!user.active) throw new APIError('Unable to sign in.', 401)
      return user
    }],
  },
  access: {
    admin: adminOnly,
    create: adminOnly,
    read: adminOrSelf,
    update: adminOrSelf,
    delete: () => false, // Deactivate users; do not leave orphaned references.
    unlock: adminOnly,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role', type: 'select', required: true,
      options: ['admin', 'member'], defaultValue: 'member',
      access: { create: adminField, update: adminField },
    },
    {
      name: 'active', type: 'checkbox', defaultValue: true, required: true,
      access: { create: adminField, update: adminField },
    },
  ],
}

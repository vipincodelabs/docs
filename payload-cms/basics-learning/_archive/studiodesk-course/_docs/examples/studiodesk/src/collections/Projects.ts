import type { CollectionConfig } from 'payload'
import { accountScope, createInAccount } from '../access/policy'

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: { useAsTitle: 'title' },
  access: {
    create: createInAccount(['manager', 'editor']),
    read: accountScope(['manager', 'editor', 'viewer']),
    update: accountScope(['manager', 'editor']),
    delete: () => false, // Archive in this baseline; add a deletion service later.
  },
  hooks: {
    beforeValidate: [({ data }) => {
      if (typeof data?.title === 'string') data.title = data.title.trim()
      return data
    }],
  },
  fields: [
    { name: 'title', type: 'text', required: true, minLength: 3, maxLength: 120 },
    {
      name: 'account', type: 'relationship', relationTo: 'accounts', required: true,
      index: true, access: { update: () => false }, // Immutable through user-facing operations.
    },
    { name: 'summary', type: 'textarea' },
    { name: 'status', type: 'select', options: ['planned', 'active', 'archived'], defaultValue: 'planned', required: true },
  ],
}

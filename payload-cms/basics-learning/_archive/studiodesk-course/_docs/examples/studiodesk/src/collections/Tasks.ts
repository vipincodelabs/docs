import type { CollectionConfig } from 'payload'
import { APIError } from 'payload'
import { accountScope, createInAccount, relationID } from '../access/policy'

export const Tasks: CollectionConfig = {
  slug: 'tasks',
  access: {
    create: createInAccount(['manager', 'editor']),
    read: accountScope(['manager', 'editor', 'viewer']),
    update: accountScope(['manager', 'editor']),
    delete: () => false,
  },
  hooks: {
    beforeValidate: [async ({ data, originalDoc, req }) => {
      const account = relationID(data?.account ?? originalDoc?.account)
      const project = relationID(data?.project ?? originalDoc?.project)
      if (account === undefined || project === undefined) throw new APIError('Account and project are required.', 400)
      const result = await req.payload.find({
        collection: 'projects',
        where: { and: [{ id: { equals: project } }, { account: { equals: account } }] },
        limit: 1, depth: 0, req, user: req.user, overrideAccess: false,
      })
      if (!result.docs.length) throw new APIError('Choose an accessible project in this account.', 400)
      return data
    }],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'account', type: 'relationship', relationTo: 'accounts', required: true, index: true, access: { update: () => false } },
    { name: 'project', type: 'relationship', relationTo: 'projects', required: true, access: { update: () => false } },
    { name: 'done', type: 'checkbox', defaultValue: false },
  ],
}

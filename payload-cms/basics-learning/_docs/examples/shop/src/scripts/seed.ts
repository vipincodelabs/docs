// Run once from a trusted terminal: npx payload run src/scripts/seed.ts
import config from '@payload-config'
import { getPayload } from 'payload'

import { requireEnv } from '../lib/env'

const payload = await getPayload({ config })

const { totalDocs } = await payload.count({ collection: 'users', overrideAccess: true })
if (totalDocs > 0) {
  payload.logger.error('Users already exist. This script only sets up an empty shop.')
  process.exit(1)
}

await payload.create({
  collection: 'users',
  overrideAccess: true,
  data: {
    name: 'Shop owner',
    email: requireEnv('SEED_ADMIN_EMAIL'),
    password: requireEnv('SEED_ADMIN_PASSWORD'),
    type: 'admin',
    active: true,
  },
})

await payload.create({
  collection: 'roles',
  overrideAccess: true,
  data: { name: 'Catalog writer', permissions: ['products:write', 'media:write'] },
})
await payload.create({
  collection: 'roles',
  overrideAccess: true,
  data: { name: 'Order support', permissions: ['orders:read', 'orders:update', 'customers:read'] },
})

const category = await payload.create({
  collection: 'categories',
  overrideAccess: true,
  data: { name: 'Mugs', slug: 'mugs' },
})
for (const [title, price, quantity] of [
  ['Blue Mug', 1500, 10],
  ['Travel Mug', 2400, 3],
] as const) {
  const product = await payload.create({
    collection: 'products',
    overrideAccess: true,
    data: {
      title,
      slug: '',
      price,
      summary: `${title}, dishwasher safe.`,
      category: category.id,
      _status: 'published',
    },
    context: { skipRevalidate: true },
  })
  await payload.create({
    collection: 'inventory',
    overrideAccess: true,
    data: { product: product.id, quantity },
  })
}

payload.logger.info('Shop seeded. Sign in at /admin.')
process.exit(0)

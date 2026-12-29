import config from '@payload-config'
import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'

import { appUrl } from '../lib/env'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'products',
    overrideAccess: false, // drafts stay out of the sitemap
    depth: 0,
    limit: 5000,
    pagination: false,
    select: { slug: true, updatedAt: true },
  })
  return [
    { url: appUrl() },
    ...docs.map((doc) => ({
      url: `${appUrl()}/products/${doc.slug}`,
      lastModified: doc.updatedAt,
    })),
  ]
}

import type { MetadataRoute } from 'next'

import { appUrl } from '../lib/env'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: ['/', '/api/media/file/'], disallow: ['/admin', '/api/'] },
    sitemap: `${appUrl()}/sitemap.xml`,
  }
}

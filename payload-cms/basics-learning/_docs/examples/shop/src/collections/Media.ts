import type { CollectionConfig } from 'payload'

import { anyone, requires } from '../access/permissions'

// Public images: product photos, logos, social share images.
export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Shop' },
  access: {
    read: anyone,
    create: requires('media:write'),
    update: requires('media:write'),
    delete: requires('media:write'),
  },
  upload: {
    // SVG is left out on purpose: an SVG file can contain scripts.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    imageSizes: [
      { name: 'card', width: 640, height: 640, position: 'centre' },
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
    adminThumbnail: 'card',
  },
  fields: [{ name: 'alt', type: 'text', required: true }],
}

import { revalidatePath } from 'next/cache'
import type { GlobalConfig } from 'payload'

import { anyone, requires } from '../access/permissions'

export const isHexColor = (value: unknown): value is string =>
  typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  admin: { group: 'Settings' },
  access: { read: anyone, update: requires('settings:write') },
  hooks: {
    afterChange: [
      ({ doc, req }) => {
        // Rebuild storefront pages that show the name, logo or colours.
        // Scripts run outside Next.js, so they set this flag to skip it.
        if (!req.context.skipRevalidate) revalidatePath('/', 'layout')
        return doc
      },
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Branding',
          fields: [
            { name: 'siteName', type: 'text', required: true, defaultValue: 'Northwind Shop' },
            { name: 'logo', type: 'upload', relationTo: 'media' },
            {
              name: 'logoDark',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Optional. Used when the dashboard is in dark mode.' },
            },
            {
              name: 'icon',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'A square image. Used in the dashboard menu and browser tab.' },
            },
            {
              name: 'brandColor',
              type: 'text',
              required: true,
              defaultValue: '#0f766e',
              admin: { components: { Field: '/components/admin/ColorField#ColorField' } },
              // This value is printed inside a <style> tag, so accept hex only.
              validate: (value: null | string | undefined) =>
                isHexColor(value) ? true : 'Use a colour like #0f766e.',
            },
          ],
        },
        {
          label: 'SEO defaults',
          fields: [
            { name: 'defaultDescription', type: 'textarea', maxLength: 160 },
            { name: 'shareImage', type: 'upload', relationTo: 'media' },
          ],
        },
      ],
    },
  ],
}

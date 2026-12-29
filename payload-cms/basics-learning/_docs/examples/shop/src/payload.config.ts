import path from 'path'
import { fileURLToPath } from 'url'

import { postgresAdapter } from '@payloadcms/db-postgres'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Categories } from './collections/Categories'
import { Inventory } from './collections/Inventory'
import { Invoices } from './collections/Invoices'
import { Media } from './collections/Media'
import { Orders } from './collections/Orders'
import { Products } from './collections/Products'
import { Roles } from './collections/Roles'
import { Users } from './collections/Users'
import { checkout } from './endpoints/checkout'
import { stripeWebhook } from './endpoints/stripeWebhook'
import { SiteSettings } from './globals/SiteSettings'
import { appUrl, requireEnv } from './lib/env'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  secret: requireEnv('PAYLOAD_SECRET'),
  serverURL: appUrl(),
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: '- Shop admin' },
    components: {
      graphics: {
        Logo: '/components/admin/Brand#Logo',
        Icon: '/components/admin/Brand#Icon',
      },
      providers: ['/components/admin/Brand#BrandTheme'],
    },
  },
  collections: [Products, Categories, Inventory, Orders, Media, Invoices, Users, Roles],
  globals: [SiteSettings],
  endpoints: [checkout, stripeWebhook],
  editor: lexicalEditor(),
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  // `push` (automatic schema sync) only runs in development. Production uses migrations.
  db: postgresAdapter({ pool: { connectionString: requireEnv('DATABASE_URL') } }),
  sharp,
  upload: { limits: { fileSize: 10 * 1024 * 1024 } }, // 10 MB, also signed into S3 uploads
  graphQL: { disable: true }, // the shop uses REST and the Local API
  plugins: [
    seoPlugin({
      collections: ['products'],
      uploadsCollection: 'media',
      tabbedUI: true,
      generateTitle: ({ doc }) => doc?.title ?? '',
      generateDescription: ({ doc }) => doc?.summary ?? '',
      generateURL: ({ doc }) => `${appUrl()}/products/${doc?.slug ?? ''}`,
    }),
    s3Storage({
      // Without a bucket name, files stay on your local disk.
      enabled: Boolean(process.env.S3_BUCKET),
      bucket: process.env.S3_BUCKET ?? '',
      collections: {
        media: { prefix: 'media' },
        invoices: { prefix: 'invoices', signedDownloads: { expiresIn: 60 } },
      },
      clientUploads: true, // browser → S3 with a presigned PUT URL
      config: {
        region: process.env.S3_REGION,
        endpoint: process.env.S3_ENDPOINT || undefined, // only for MinIO, R2 and similar
        forcePathStyle: Boolean(process.env.S3_ENDPOINT),
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID ?? '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? '',
        },
      },
    }),
  ],
})

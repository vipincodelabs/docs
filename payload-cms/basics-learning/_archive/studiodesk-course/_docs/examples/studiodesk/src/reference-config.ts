// Merge these settings into the scaffold's src/payload.config.ts.
// Keep its generated routes, import-map setup, aliases, and Next config.
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import sharp from 'sharp'
import { Users } from './collections/Users'
import { Accounts } from './collections/Accounts'
import { Memberships } from './collections/Memberships'
import { Projects } from './collections/Projects'
import { Tasks } from './collections/Tasks'
import { myProjects } from './endpoints/myProjects'

const required = (name: string): string => {
  const value = process.env[name]
  if (!value) throw new Error(`Missing environment variable: ${name}`)
  return value
}

export default buildConfig({
  secret: required('PAYLOAD_SECRET'),
  serverURL: required('APP_URL'),
  admin: { user: 'users' },
  collections: [Users, Accounts, Memberships, Projects, Tasks],
  endpoints: [myProjects],
  editor: lexicalEditor(),
  sharp,
  db: postgresAdapter({
    pool: { connectionString: required('DATABASE_URL') },
    push: process.env.NODE_ENV !== 'production',
  }),
})

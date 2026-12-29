import { getPayload } from 'payload'
import config from '@payload-config'

// Run only from a trusted terminal, before exposing an empty database publicly.
const payload = await getPayload({ config })
const email = process.env.BOOTSTRAP_EMAIL
const password = process.env.BOOTSTRAP_PASSWORD
if (!email || !password || password.length < 16) throw new Error('Set bootstrap email and a password of at least 16 characters.')
const existing = await payload.find({ collection: 'users', limit: 1, depth: 0, overrideAccess: true })
if (existing.totalDocs !== 0) throw new Error('Bootstrap only works with an empty users collection.')
await payload.create({
  collection: 'users', overrideAccess: true, // Intentional, trusted first-admin operation.
  data: { email, password, name: 'Platform administrator', role: 'admin', active: true },
})
payload.logger.info('First admin created. Remove bootstrap environment variables.')
process.exit(0)

import { randomUUID } from 'node:crypto'

import type { Payload, SanitizedConfig } from 'payload'
import { vi } from 'vitest'

// Pages are not running here, so replace the Next.js cache call.
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

// Every spec file uses its own database, so files can run at the same time.
export async function startShop(database: string) {
  const base = process.env.TEST_DATABASE_SERVER ?? 'postgresql://postgres:postgres@localhost:5433'
  process.env.DATABASE_URL = `${base}/${database}`
  process.env.PAYLOAD_SECRET = 'test-secret'
  process.env.APP_URL = 'http://localhost:3000'

  const config = (await import('../../src/payload.config')).default
  const { getPayload } = await import('payload')
  const payload = await getPayload({ config })
  return { payload, api: client(config) }
}

// Sends real HTTP requests through Payload's REST router, without starting a server.
function client(config: Promise<SanitizedConfig> | SanitizedConfig) {
  return async (method: string, path: string, options: { body?: unknown; token?: string } = {}) => {
    const routes = await import('@payloadcms/next/routes')
    const handler = {
      GET: routes.REST_GET,
      POST: routes.REST_POST,
      PATCH: routes.REST_PATCH,
      DELETE: routes.REST_DELETE,
    }[method]!
    const url = new URL(`http://localhost:3000/api${path}`)
    const request = new Request(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(options.token ? { Authorization: `JWT ${options.token}` } : {}),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    })
    const slug = url.pathname.replace('/api/', '').split('/')
    const response = await handler(config as never)(request, {
      params: Promise.resolve({ slug }),
    } as never)
    const text = await response.text()
    let json: any = null
    try {
      json = JSON.parse(text)
    } catch {
      /* not JSON */
    }
    return { status: response.status, json, text, headers: response.headers }
  }
}

export type Api = ReturnType<typeof client>
export const password = 'correct-horse-battery'

export async function makeUser(
  payload: Payload,
  data: { type?: 'admin' | 'customer' | 'staff'; staffRoles?: number[] } = {},
) {
  const email = `${randomUUID()}@example.com`
  const user = await payload.create({
    collection: 'users',
    data: { name: 'Test', email, password, type: 'customer', active: true, ...data },
  })
  const { token } = await payload.login({ collection: 'users', data: { email, password } })
  return { user, email, token: token! }
}

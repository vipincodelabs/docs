import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import type { Payload } from 'payload'
// @ts-expect-error s3rver has no types
import S3rver from 's3rver'
import sharp from 'sharp'
import { afterAll, beforeAll, expect, it, vi } from 'vitest'

import { uploadImage } from '../../src/lib/uploadImage'
import { type Api, makeUser, startShop } from './helpers'

let payload: Payload
let api: Api
let s3: any
let asUser = '' // the token our fake browser sends
const realFetch = globalThis.fetch
const s3Calls: string[] = []

beforeAll(async () => {
  s3 = new S3rver({
    port: 0,
    silent: true,
    directory: mkdtempSync(path.join(tmpdir(), 'shop-s3-')),
    configureBuckets: [{ name: 'shop', configs: [] }],
  } as any)
  const { port } = await s3.run()
  Object.assign(process.env, {
    S3_BUCKET: 'shop',
    S3_REGION: 'us-east-1',
    S3_ACCESS_KEY_ID: 'S3RVER',
    S3_SECRET_ACCESS_KEY: 'S3RVER',
    S3_ENDPOINT: `http://localhost:${port}`,
  })
  ;({ payload, api } = await startShop('shop_s3'))

  // Pretend to be a browser: relative URLs go to Payload, absolute ones to S3.
  const { default: config } = await import('../../src/payload.config')
  const { REST_POST } = await import('@payloadcms/next/routes')
  vi.stubGlobal('fetch', async (input: any, init: any) => {
    if (typeof input !== 'string' || !input.startsWith('/api/')) {
      s3Calls.push(`${init?.method} ${String(input).split('?')[0]}`)
      return realFetch(input, init)
    }
    const request = new Request(`http://localhost:3000${input}`, init)
    if (asUser) request.headers.set('Authorization', `JWT ${asUser}`)
    const slug = input.replace('/api/', '').split('/')
    return REST_POST(config)(request, { params: Promise.resolve({ slug }) } as never)
  })
})
afterAll(async () => {
  vi.unstubAllGlobals()
  await s3?.close()
})

const image = async (name = 'mug.png') => {
  const bytes = await sharp({
    create: { width: 1400, height: 1400, channels: 3, background: '#0f766e' },
  })
    .png()
    .toBuffer()
  return new File([new Uint8Array(bytes)], name, { type: 'image/png' })
}

it('staff upload straight to S3, and Payload serves the image', async () => {
  const writer = await payload.create({
    collection: 'roles',
    data: { name: `media-${Math.random()}`, permissions: ['media:write'] },
  })
  asUser = (await makeUser(payload, { type: 'staff', staffRoles: [writer.id] })).token
  const doc = await uploadImage(await image(), 'A mug')
  expect(s3Calls.filter((call) => call.startsWith('PUT')).length).toBe(1)
  expect(doc).toMatchObject({ alt: 'A mug', mimeType: 'image/png', width: 1400 })
  expect(doc.sizes.og).toMatchObject({ width: 1200, height: 630 })
  const file = await api('GET', new URL(doc.url, 'http://localhost').pathname.replace('/api', ''))
  expect(file.status).toBe(200)
})

it('visitors and customers never get a presigned URL', async () => {
  asUser = ''
  await expect(uploadImage(await image(), 'x')).rejects.toThrow('not allowed')
  asUser = (await makeUser(payload)).token
  await expect(uploadImage(await image(), 'x')).rejects.toThrow('not allowed')
})

it('refuses wrong file types and files over the limit', async () => {
  asUser = (await makeUser(payload, { type: 'admin' })).token
  await expect(
    uploadImage(new File(['<svg/>'], 'x.svg', { type: 'image/svg+xml' }), 'x'),
  ).rejects.toThrow('not allowed')
  await expect(
    uploadImage(
      new File([new Uint8Array(11 * 1024 * 1024)], 'big.png', { type: 'image/png' }),
      'x',
    ),
  ).rejects.toThrow('not allowed')
})

it('private invoices redirect their owner to a short-lived URL and refuse others', async () => {
  const [owner, stranger] = [await makeUser(payload), await makeUser(payload)]
  const data = Buffer.from(
    '%PDF-1.4\n1 0 obj<<>>endobj\nxref\n0 1\ntrailer<<>>\nstartxref\n9\n%%EOF',
  )
  const invoice = await payload.create({
    collection: 'invoices',
    data: { customer: owner.user.id as number },
    file: { data, mimetype: 'application/pdf', name: `inv-${Date.now()}.pdf`, size: data.length },
  })
  const url = `/invoices/file/${invoice.filename}`
  const ok = await api('GET', url, { token: owner.token })
  expect(ok.status).toBe(302)
  expect(ok.headers.get('location')).toContain('X-Amz-Expires=60')
  expect((await realFetch(ok.headers.get('location')!)).status).toBe(200)
  for (const token of [stranger.token, undefined]) {
    expect((await api('GET', url, { token })).status).toBeGreaterThanOrEqual(400)
  }
})

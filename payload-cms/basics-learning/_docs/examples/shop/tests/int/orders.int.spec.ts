import type { Payload } from 'payload'
import Stripe from 'stripe'
import { beforeAll, expect, it, vi } from 'vitest'

import { type Api, makeUser, startShop } from './helpers'

process.env.STRIPE_SECRET_KEY = 'sk_test_fake'
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test'

// Keep Stripe's real signature code. Replace only the call that needs the network.
const stripe = new Stripe('sk_test_fake')
const createSession = vi
  .spyOn(stripe.checkout.sessions, 'create')
  .mockImplementation((async () => ({
    id: `cs_${Math.random()}`,
    url: 'https://checkout.stripe.com/x',
  })) as never)
let keyIsMissing = false
vi.mock('../../src/lib/stripe', () => ({
  getStripe: () => {
    if (keyIsMissing) throw new Error('Missing environment variable: STRIPE_SECRET_KEY')
    return stripe
  },
}))

let payload: Payload
let api: Api
let webhook: (event: unknown, secret?: string) => Promise<number>

beforeAll(async () => {
  ;({ payload, api } = await startShop('shop_orders'))
  const { default: config } = await import('../../src/payload.config')
  const { REST_POST } = await import('@payloadcms/next/routes')
  webhook = async (event, secret = 'whsec_test') => {
    const body = JSON.stringify(event)
    const request = new Request('http://localhost:3000/api/stripe/webhook', {
      method: 'POST',
      body,
      headers: {
        'stripe-signature': stripe.webhooks.generateTestHeaderString({ payload: body, secret }),
      },
    })
    const context = { params: Promise.resolve({ slug: ['stripe', 'webhook'] }) }
    return (await REST_POST(config)(request, context as never)).status
  }
})

const setup = async (quantity: number, price = 1500) => {
  const product = await payload.create({
    collection: 'products',
    data: { title: `Mug ${Math.random()}`, slug: '', price, _status: 'published' },
  })
  const stock = await payload.create({
    collection: 'inventory',
    data: { product: product.id, quantity },
  })
  const left = async () =>
    (await payload.findByID({ collection: 'inventory', id: stock.id })).quantity
  return { product, left, buyer: await makeUser(payload) }
}
const buy = async (token: string, id: number, quantity: number, extra = {}) =>
  api('POST', '/checkout', { token, body: { items: [{ id, quantity, ...extra }], ...extra } })
const latestOrder = async (customer: number) =>
  (
    await payload.find({
      collection: 'orders',
      where: { customer: { equals: customer } },
      sort: '-createdAt',
      limit: 1,
      depth: 0,
    })
  ).docs[0]
const paid = (order: { id: number; total: number }, change = {}) => ({
  id: `evt_${Math.random()}`,
  object: 'event',
  type: 'checkout.session.completed',
  data: {
    object: {
      metadata: { orderId: String(order.id) },
      payment_status: 'paid',
      amount_total: order.total,
      currency: 'usd',
      ...change,
    },
  },
})

it('needs a login and a valid cart', async () => {
  const { product, buyer } = await setup(5)
  expect(
    (await api('POST', '/checkout', { body: { items: [{ id: product.id, quantity: 1 }] } })).status,
  ).toBe(401)
  for (const quantity of [0, -1, 1.5, 21])
    expect((await buy(buyer.token, product.id, quantity)).status).toBe(400)
  expect((await api('POST', '/checkout', { token: buyer.token, body: { items: [] } })).status).toBe(
    400,
  )
})

it('uses database prices and ignores a price sent by the browser', async () => {
  const { product, buyer } = await setup(5)
  const res = await buy(buyer.token, product.id, 2, { price: 1, unitPrice: 1, total: 1 })
  expect(res.status).toBe(200)
  expect(res.json.url).toContain('stripe.com')
  expect((await latestOrder(buyer.user.id as number)).total).toBe(3000)
  const [args] = createSession.mock.lastCall as any
  expect(args.line_items[0].price_data.unit_amount).toBe(1500)
})

it('refuses more than the stock, and refuses drafts', async () => {
  const { product, buyer } = await setup(1)
  expect((await buy(buyer.token, product.id, 2)).status).toBe(409)
  await payload.update({ collection: 'products', id: product.id, data: { _status: 'draft' } })
  expect((await buy(buyer.token, product.id, 1)).status).toBe(409)
})

it('cancels the order when Stripe is down', async () => {
  const { product, buyer } = await setup(5)
  createSession.mockRejectedValueOnce(new Error('network'))
  expect((await buy(buyer.token, product.id, 1)).status).toBe(502)
  expect((await latestOrder(buyer.user.id as number)).status).toBe('cancelled')
})

it('cancels the order when the Stripe key is missing', async () => {
  const { product, buyer } = await setup(5)
  keyIsMissing = true
  const { status } = await buy(buyer.token, product.id, 1).finally(() => {
    keyIsMissing = false
  })
  expect(status).toBe(502)
  expect((await latestOrder(buyer.user.id as number)).status).toBe('cancelled')
})

it('rejects a bad signature and changes nothing', async () => {
  const { product, buyer, left } = await setup(5)
  await buy(buyer.token, product.id, 1)
  const order = await latestOrder(buyer.user.id as number)
  expect(await webhook(paid(order), 'whsec_wrong')).toBe(400)
  expect((await latestOrder(buyer.user.id as number)).status).toBe('pending')
  expect(await left()).toBe(5)
})

it('fulfils once when the same event arrives five times together', async () => {
  const { product, buyer, left } = await setup(5)
  await buy(buyer.token, product.id, 2)
  const event = paid(await latestOrder(buyer.user.id as number))
  const statuses = await Promise.all(Array.from({ length: 5 }, () => webhook(event)))
  expect(statuses).toEqual([200, 200, 200, 200, 200])
  expect(await left()).toBe(3)
  expect((await latestOrder(buyer.user.id as number)).status).toBe('paid')
})

it('never sells the last item twice', async () => {
  const { product, buyer, left } = await setup(1)
  const second = await makeUser(payload)
  await buy(buyer.token, product.id, 1)
  await buy(second.token, product.id, 1)
  const orders = [
    await latestOrder(buyer.user.id as number),
    await latestOrder(second.user.id as number),
  ]
  await Promise.all(orders.map((order) => webhook(paid(order))))
  const after = await Promise.all(
    orders.map((o) => payload.findByID({ collection: 'orders', id: o.id })),
  )
  expect(after.map((o) => o.status).sort()).toEqual(['needs-attention', 'paid'])
  expect(await left()).toBe(0)
})

it('waits for slow payments and rejects a wrong amount', async () => {
  const { product, buyer, left } = await setup(5)
  await buy(buyer.token, product.id, 1)
  const order = await latestOrder(buyer.user.id as number)
  expect(await webhook(paid(order, { payment_status: 'unpaid' }))).toBe(200)
  expect(await webhook(paid(order, { amount_total: 1 }))).toBe(500)
  expect((await latestOrder(buyer.user.id as number)).status).toBe('pending')
  expect(await left()).toBe(5)
})

it('rolls everything back when a step fails', async () => {
  const { product, buyer, left } = await setup(5)
  await buy(buyer.token, product.id, 1)
  const order = await latestOrder(buyer.user.id as number)
  const real = payload.db.updateOne
  payload.db.updateOne = (async (args: any) => {
    if (args.collection === 'inventory') throw new Error('database lost')
    return real.call(payload.db, args)
  }) as typeof real
  try {
    expect(await webhook(paid(order))).toBe(500)
  } finally {
    payload.db.updateOne = real
  }
  expect((await latestOrder(buyer.user.id as number)).status).toBe('pending')
  expect(await webhook(paid(order))).toBe(200) // Stripe's retry succeeds
  expect(await left()).toBe(4)
})

it('expired sessions cancel pending orders, never paid ones', async () => {
  const { product, buyer } = await setup(5)
  await buy(buyer.token, product.id, 1)
  const order = await latestOrder(buyer.user.id as number)
  const expired = { ...paid(order), type: 'checkout.session.expired' }
  await webhook(paid(order))
  await webhook(expired)
  expect((await latestOrder(buyer.user.id as number)).status).toBe('paid')
})

it('customers see only their own orders and cannot create or edit them', async () => {
  const { product, buyer } = await setup(5)
  await buy(buyer.token, product.id, 1)
  const order = await latestOrder(buyer.user.id as number)
  const stranger = await makeUser(payload)
  expect((await api('GET', `/orders/${order.id}`, { token: buyer.token })).status).toBe(200)
  expect((await api('GET', `/orders/${order.id}`, { token: stranger.token })).status).toBe(404)
  await api('PATCH', `/orders/${order.id}`, { token: buyer.token, body: { status: 'paid' } })
  expect((await latestOrder(buyer.user.id as number)).status).toBe('pending')
  expect((await api('POST', '/orders', { token: buyer.token, body: { total: 1 } })).status).toBe(
    403,
  )
})

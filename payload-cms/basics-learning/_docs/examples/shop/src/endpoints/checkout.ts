import { APIError, type Endpoint } from 'payload'

import { getActor } from '../access/permissions'
import { appUrl } from '../lib/env'
import { CURRENCY } from '../lib/money'
import { getStripe } from '../lib/stripe'

// Accept only product ids and quantities. Prices always come from the database.
function readCart(body: unknown): Map<number, number> {
  const items = (body as { items?: unknown } | null)?.items
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    throw new APIError('Your cart is empty or too large.', 400, undefined, true)
  }
  const cart = new Map<number, number>()
  for (const item of items) {
    const { id, quantity } = (item ?? {}) as { id?: unknown; quantity?: unknown }
    if (!Number.isInteger(id) || !Number.isInteger(quantity) || Number(quantity) < 1) {
      throw new APIError('Your cart contains an invalid item.', 400, undefined, true)
    }
    const total = (cart.get(Number(id)) ?? 0) + Number(quantity)
    if (total > 20) throw new APIError('The limit is 20 of each item.', 400, undefined, true)
    cart.set(Number(id), total)
  }
  return cart
}

export const checkout: Endpoint = {
  path: '/checkout',
  method: 'post',
  handler: async (req) => {
    const actor = await getActor(req)
    if (!actor || !req.user) throw new APIError('Please sign in first.', 401, undefined, true)

    const body: unknown = await req.json?.().catch(() => null)
    const cart = readCart(body)
    const ids = [...cart.keys()]

    const { docs: products } = await req.payload.find({
      collection: 'products',
      where: { and: [{ id: { in: ids } }, { _status: { equals: 'published' } }] },
      depth: 0,
      pagination: false,
      overrideAccess: false,
      user: req.user,
      req,
    })
    const { docs: stock } = await req.payload.find({
      collection: 'inventory',
      where: { product: { in: ids } },
      depth: 0,
      pagination: false,
      overrideAccess: true, // customers cannot read stock; only a yes/no leaves this function
      req,
    })
    const inStock = new Map(stock.map((row) => [row.product, row.quantity]))

    const items = ids.map((id) => {
      const product = products.find((p) => p.id === id)
      const quantity = cart.get(id)!
      if (!product || (inStock.get(id) ?? 0) < quantity) {
        throw new APIError('An item is no longer available.', 409, undefined, true)
      }
      return { product: product.id, title: product.title, unitPrice: product.price, quantity }
    })
    const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)

    const order = await req.payload.create({
      collection: 'orders',
      data: { customer: actor.id as number, items, total, currency: CURRENCY, status: 'pending' },
      overrideAccess: true, // the server built every value above
      req,
    })

    const { email } = req.user
    // `async` also turns a missing Stripe key into a rejection, so the catch below handles it.
    const openPaymentPage = async () =>
      getStripe().checkout.sessions.create(
        {
          mode: 'payment',
          customer_email: email,
          line_items: items.map((item) => ({
            quantity: item.quantity,
            price_data: {
              currency: CURRENCY,
              unit_amount: item.unitPrice,
              product_data: { name: item.title },
            },
          })),
          metadata: { orderId: String(order.id) },
          success_url: `${appUrl()}/checkout/success?order=${order.id}`,
          cancel_url: `${appUrl()}/cart`,
        },
        { idempotencyKey: `checkout-order-${order.id}` },
      )

    const session = await openPaymentPage().catch(async (error: unknown) => {
      req.payload.logger.error({ err: error, msg: `Stripe checkout failed, order ${order.id}` })
      await req.payload.update({
        collection: 'orders',
        id: order.id,
        data: { status: 'cancelled' },
        overrideAccess: true,
        req,
      })
      throw new APIError('Payments are not available right now.', 502, undefined, true)
    })

    await req.payload.update({
      collection: 'orders',
      id: order.id,
      data: { stripeSessionId: session.id },
      overrideAccess: true,
      req,
    })
    return Response.json({ url: session.url })
  },
}

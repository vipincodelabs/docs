import { commitTransaction, initTransaction, killTransaction, type PayloadRequest } from 'payload'

type Paid = { orderId: number | string; amount: null | number; currency: null | string }

// Safe to call many times for one order: Stripe retries webhooks and can send duplicates.
export async function fulfilOrder(req: PayloadRequest, { orderId, amount, currency }: Paid) {
  const { payload } = req
  const ownsTransaction = await initTransaction(req)

  try {
    const order = await payload.findByID({
      collection: 'orders',
      id: orderId,
      depth: 0,
      overrideAccess: true,
      req,
    })
    if (order.total !== amount || order.currency !== currency) {
      throw new Error(
        `Order ${orderId}: Stripe charged ${amount} ${currency}, expected ${order.total}`,
      )
    }

    // One UPDATE ... WHERE status = 'pending'. Only one caller can win this.
    const claimed = await payload.db.updateOne({
      collection: 'orders',
      where: { and: [{ id: { equals: order.id } }, { status: { equals: 'pending' } }] },
      data: { status: 'paid', paidAt: new Date().toISOString() },
      options: { atomic: true },
      req,
    })
    if (!claimed) {
      if (ownsTransaction) await commitTransaction(req)
      return 'already-handled'
    }

    let shortage = false
    for (const item of order.items) {
      // Subtract only while enough stock remains, in a single database statement.
      const updated = await payload.db.updateOne({
        collection: 'inventory',
        where: {
          and: [
            { product: { equals: item.product } },
            { quantity: { greater_than_equal: item.quantity } },
          ],
        },
        data: { quantity: { $inc: -item.quantity } },
        options: { atomic: true },
        req,
      })
      if (!updated) shortage = true
    }

    // The customer has paid, so do not fail. Flag it for a person to refund or restock.
    if (shortage) {
      await payload.db.updateOne({
        collection: 'orders',
        id: order.id,
        data: { status: 'needs-attention' },
        req,
      })
    }

    if (ownsTransaction) await commitTransaction(req)
    return shortage ? 'needs-attention' : 'paid'
  } catch (error) {
    if (ownsTransaction) await killTransaction(req)
    throw error
  }
}

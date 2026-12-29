import config from '@payload-config'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { SignOut } from '../../../components/SignOut'
import { formatMoney } from '../../../lib/money'

export const metadata: Metadata = { title: 'Your orders', robots: { index: false } }

export default async function AccountPage() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() }) // reads the login cookie
  if (!user) redirect('/login')

  const { docs: orders } = await payload.find({
    collection: 'orders',
    where: { customer: { equals: user.id } }, // staff also see only their own orders here
    overrideAccess: false,
    user,
    depth: 0,
    limit: 20,
    sort: '-createdAt',
  })
  return (
    <>
      <h1>Hello, {user.name}</h1>
      {orders.length === 0 && <p>No orders yet.</p>}
      <ul>
        {orders.map((order) => (
          <li key={order.id}>
            Order {order.id}: {formatMoney(order.total)}, {order.status}, {order.fulfilment}
          </li>
        ))}
      </ul>
      <SignOut />
    </>
  )
}

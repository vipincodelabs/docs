import type { Metadata } from 'next'
import Link from 'next/link'

import { ClearCart } from '../../../../components/ClearCart'

export const metadata: Metadata = { title: 'Thank you', robots: { index: false } }

// Anyone can open this URL, so it must not mark anything as paid. The webhook does that.
export default function SuccessPage() {
  return (
    <>
      <ClearCart />
      <h1>Thank you</h1>
      <p>
        We are confirming your payment. See the status on <Link href="/account">your account</Link>.
      </p>
    </>
  )
}

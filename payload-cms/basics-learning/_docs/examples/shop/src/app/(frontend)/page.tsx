import config from '@payload-config'
import Link from 'next/link'
import { getPayload } from 'payload'

import { formatMoney } from '../../lib/money'
import { asMedia } from '../../lib/settings'

export const revalidate = 300 // rebuild at most every 5 minutes; hooks refresh sooner

export default async function HomePage() {
  const payload = await getPayload({ config })
  const { docs: products } = await payload.find({
    collection: 'products',
    overrideAccess: false, // no user: exactly what an anonymous visitor may read
    depth: 1,
    limit: 24,
    sort: '-createdAt',
    select: { title: true, slug: true, price: true, images: true },
  })
  return (
    <>
      <h1>Products</h1>
      <ul className="grid">
        {products.map((product) => {
          const image = asMedia(product.images?.[0])
          return (
            <li key={product.id}>
              <Link href={`/products/${product.slug}`}>
                {image?.sizes?.card?.url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img alt={image.alt} height={640} src={image.sizes.card.url} width={640} />
                )}
                <h2>{product.title}</h2>
              </Link>
              <p>{formatMoney(product.price)}</p>
            </li>
          )
        })}
      </ul>
    </>
  )
}

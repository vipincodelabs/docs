import config from '@payload-config'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import { cache } from 'react'

import { AddToCart } from '../../../../components/AddToCart'
import { appUrl } from '../../../../lib/env'
import { CURRENCY, formatMoney } from '../../../../lib/money'
import { asMedia } from '../../../../lib/settings'

export const revalidate = 300
export const generateStaticParams = () => [] // build each page on its first visit, then cache it

type Props = { params: Promise<{ slug: string }> }

// Called by the page and by generateMetadata, but runs one query.
const getProduct = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'products',
    where: { slug: { equals: slug } },
    overrideAccess: false,
    depth: 1,
    limit: 1,
  })
  return docs[0] ?? null
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug)
  if (!product) return {}
  const image = asMedia(product.meta?.image) ?? asMedia(product.images?.[0])
  const url = `/products/${product.slug}`
  const title = product.meta?.title || product.title
  const description = product.meta?.description || product.summary || undefined
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      images: image?.sizes?.og?.url ?? image?.url ?? undefined,
    },
  }
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).slug)
  if (!product) notFound()
  const image = asMedia(product.images?.[0])

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.summary ?? undefined,
    image: image?.url ? new URL(image.url, appUrl()).href : undefined,
    offers: {
      '@type': 'Offer',
      price: (product.price / 100).toFixed(2),
      priceCurrency: CURRENCY.toUpperCase(),
      url: `${appUrl()}/products/${product.slug}`,
    },
  }

  return (
    <article>
      <script
        // Escaping "<" stops a product title from closing the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        type="application/ld+json"
      />
      <h1>{product.title}</h1>
      {image?.url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt={image.alt} src={image.sizes?.card?.url ?? image.url} />
      )}
      <p>{formatMoney(product.price)}</p>
      <p>{product.summary}</p>
      {product.description && <RichText data={product.description} />}
      <AddToCart id={product.id} price={product.price} title={product.title} />
    </article>
  )
}

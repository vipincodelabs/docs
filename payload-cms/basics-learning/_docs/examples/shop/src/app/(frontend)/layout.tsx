import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { readableOn } from '../../components/admin/Brand'
import { isHexColor } from '../../globals/SiteSettings'
import { appUrl } from '../../lib/env'
import { asMedia, getSettings } from '../../lib/settings'
import './styles.css'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings()
  const image = asMedia(settings.shareImage)?.sizes?.og?.url
  const icon = asMedia(settings.icon)?.url
  return {
    metadataBase: new URL(appUrl()), // turns relative image and canonical URLs into full ones
    title: { default: settings.siteName, template: `%s | ${settings.siteName}` },
    description: settings.defaultDescription ?? undefined,
    icons: icon ? { icon } : undefined,
    openGraph: {
      siteName: settings.siteName,
      type: 'website',
      images: image ? [image] : undefined,
    },
  }
}

export default async function Layout({ children }: { children: ReactNode }) {
  const settings = await getSettings()
  const logo = asMedia(settings.logo)
  const brand = isHexColor(settings.brandColor) ? settings.brandColor : '#0f766e'
  return (
    <html lang="en">
      <body>
        <style>{`:root { --brand: ${brand}; --brand-text: ${readableOn(brand)}; }`}</style>
        <header>
          <Link href="/">
            {logo?.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img alt={settings.siteName} height={32} src={logo.url} />
            ) : (
              settings.siteName
            )}
          </Link>
          <nav>
            <Link href="/cart">Cart</Link>
            <Link href="/account">Account</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  )
}

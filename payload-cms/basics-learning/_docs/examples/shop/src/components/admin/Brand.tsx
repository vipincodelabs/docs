import type { ReactNode } from 'react'

import { asMedia, getSettings } from '../../lib/settings'
import { isHexColor } from '../../globals/SiteSettings'

// Large logo on the login screen, with an optional version for dark mode.
export async function Logo() {
  const settings = await getSettings()
  const light = asMedia(settings.logo)
  const dark = asMedia(settings.logoDark) ?? light
  if (!light?.url) return <strong style={{ fontSize: 28 }}>{settings.siteName}</strong>
  const style = { height: 56, width: 'auto', maxWidth: '100%' }
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt={settings.siteName} className="brand-light" src={light.url} style={style} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt={settings.siteName} className="brand-dark" src={dark?.url ?? ''} style={style} />
    </>
  )
}

// Small square mark in the dashboard header. The slot is about 18 pixels wide.
export async function Icon() {
  const settings = await getSettings()
  const icon = asMedia(settings.icon)
  if (!icon?.url) return <strong>{settings.siteName.charAt(0)}</strong>
  const style = { width: '100%', height: '100%', objectFit: 'contain' } as const
  // eslint-disable-next-line @next/next/no-img-element
  return <img alt={settings.siteName} src={icon.url} style={style} />
}

// Wraps the whole admin panel and turns the saved colour into CSS variables.
export async function BrandTheme({ children }: { children: ReactNode }) {
  const { brandColor } = await getSettings()
  const color = isHexColor(brandColor) ? brandColor : '#0f766e'
  return (
    <>
      <style>{`:root { --brand: ${color}; --brand-text: ${readableOn(color)}; }`}</style>
      {children}
    </>
  )
}

// Black or white text, whichever has the stronger WCAG contrast on this colour.
export function readableOn(hex: string): '#000000' | '#ffffff' {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return 1.05 / (luminance + 0.05) >= (luminance + 0.05) / 0.05 ? '#ffffff' : '#000000'
}

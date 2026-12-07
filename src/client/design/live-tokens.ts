import { type LinearRgb, type Oklch, oklchToLinear, parseOklch, toHex } from './color'

/** Reads a custom property from the live stylesheet (client only). */
export function readCssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

export interface ColorToken {
  name: string
  oklch: Oklch
  rgb: LinearRgb
  hex: string
}

/** A `--color-*` token as the browser sees it, measured with the same maths as the token tests. */
export function readColorToken(name: string): ColorToken | null {
  const oklch = parseOklch(readCssVar(`--color-${name}`))
  if (!oklch) return null
  const rgb = oklchToLinear(oklch)
  return { name, oklch, rgb, hex: toHex(rgb) }
}

export const formatOklch = ({ l, c, h }: Oklch) =>
  `${+l.toFixed(3)} ${+c.toFixed(3)} ${+h.toFixed(1)}`

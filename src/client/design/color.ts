/**
 * Colour maths behind the palette checks (D-035, D-055, D-056): OKLCH to sRGB, WCAG contrast,
 * colour-vision-deficiency simulation and perceptual distance in OKLab. Pure functions, shared by
 * the token tests and the /design page.
 */

export interface Oklch {
  /** Lightness, 0 to 1. */
  l: number
  /** Chroma, 0 to about 0.37. */
  c: number
  /** Hue in degrees. */
  h: number
}

/** Linear-light sRGB, each channel 0 to 1. */
export type LinearRgb = readonly [number, number, number]

export type Vision = 'normal' | 'protanopia' | 'deuteranopia' | 'tritanopia'

export const VISIONS: readonly Vision[] = ['normal', 'deuteranopia', 'protanopia', 'tritanopia']

const OKLCH_PATTERN = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*\)$/i

/** Parses `oklch(0.72 0.13 245)` or its minified form `oklch(72% .13 245)`. */
export function parseOklch(value: string): Oklch | null {
  const match = OKLCH_PATTERN.exec(value.trim())
  if (!match) return null
  const [, lightness, percent, chroma, hue] = match
  return {
    l: Number(lightness) / (percent ? 100 : 1),
    c: Number(chroma),
    h: Number(hue),
  }
}

/** OKLCH to linear sRGB, without clamping (channels outside 0..1 mean out of gamut). */
function oklchToRawLinear({ l, c, h }: Oklch): [number, number, number] {
  const a = c * Math.cos((h * Math.PI) / 180)
  const b = c * Math.sin((h * Math.PI) / 180)
  const lp = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const mp = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const sp = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * lp - 3.3077115913 * mp + 0.2309699292 * sp,
    -1.2684380046 * lp + 2.6097574011 * mp - 0.3413193965 * sp,
    -0.0041960863 * lp - 0.7034186147 * mp + 1.707614701 * sp,
  ]
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const GAMUT_TOLERANCE = 1e-4

export function isInSrgbGamut(color: Oklch): boolean {
  return oklchToRawLinear(color).every((x) => x >= -GAMUT_TOLERANCE && x <= 1 + GAMUT_TOLERANCE)
}

export function oklchToLinear(color: Oklch): LinearRgb {
  const [r, g, b] = oklchToRawLinear(color)
  return [clamp01(r), clamp01(g), clamp01(b)]
}

const encode = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)

export function toHex(color: LinearRgb): string {
  return `#${color
    .map((x) =>
      Math.round(encode(x) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`
}

/** WCAG 2 relative luminance (the channels are already linear). */
export function relativeLuminance([r, g, b]: LinearRgb): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG 2 contrast ratio, 1 to 21. */
export function contrastRatio(a: LinearRgb, b: LinearRgb): number {
  const la = relativeLuminance(a) + 0.05
  const lb = relativeLuminance(b) + 0.05
  return Math.max(la, lb) / Math.min(la, lb)
}

/** Machado, Oliveira and Fernandes (2009), severity 1, applied to linear RGB. */
const CVD_MATRICES: Record<Exclude<Vision, 'normal'>, readonly (readonly number[])[]> = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
}

export function simulate(color: LinearRgb, vision: Vision): LinearRgb {
  if (vision === 'normal') return color
  const m = CVD_MATRICES[vision]
  const [r, g, b] = color
  return [
    clamp01(m[0][0] * r + m[0][1] * g + m[0][2] * b),
    clamp01(m[1][0] * r + m[1][1] * g + m[1][2] * b),
    clamp01(m[2][0] * r + m[2][1] * g + m[2][2] * b),
  ]
}

function linearToOklab([r, g, b]: LinearRgb): [number, number, number] {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

/**
 * Perceptual distance between two colours as seen with the given vision, in OKLab units × 100.
 * Indicative thresholds used for the palette (Claude's heuristic, see ui-ux.md): 10 and above
 * distinct, 6 to 10 close, below 6 confused.
 */
export function distance(a: LinearRgb, b: LinearRgb, vision: Vision = 'normal'): number {
  const [l1, a1, b1] = linearToOklab(simulate(a, vision))
  const [l2, a2, b2] = linearToOklab(simulate(b, vision))
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2) * 100
}

export const DISTINCT = 10
export const CONFUSED = 6

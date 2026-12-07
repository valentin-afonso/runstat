import { describe, expect, it } from 'vitest'
import {
  contrastRatio,
  distance,
  isInSrgbGamut,
  oklchToLinear,
  parseOklch,
  simulate,
  toHex,
} from './color'

describe('parseOklch', () => {
  it('reads the authored and the minified forms', () => {
    expect(parseOklch('oklch(0.72 0.13 245)')).toEqual({ l: 0.72, c: 0.13, h: 245 })
    expect(parseOklch(' oklch(72% .13 245) ')).toEqual({ l: 0.72, c: 0.13, h: 245 })
    expect(parseOklch('oklch(0 0 0)')).toEqual({ l: 0, c: 0, h: 0 })
  })

  it('rejects anything else', () => {
    expect(parseOklch('#56acf0')).toBeNull()
    expect(parseOklch('var(--color-type-easy)')).toBeNull()
  })
})

describe('OKLCH to sRGB', () => {
  it('maps black, white and the sRGB red primary', () => {
    expect(toHex(oklchToLinear({ l: 0, c: 0, h: 0 }))).toBe('#000000')
    expect(toHex(oklchToLinear({ l: 1, c: 0, h: 0 }))).toBe('#ffffff')
    expect(toHex(oklchToLinear({ l: 0.62796, c: 0.25768, h: 29.234 }))).toBe('#ff0000')
  })

  it('detects colours outside the sRGB gamut', () => {
    expect(isInSrgbGamut({ l: 0.7, c: 0.25, h: 340 })).toBe(true)
    expect(isInSrgbGamut({ l: 0.9, c: 0.3, h: 145 })).toBe(false)
  })
})

describe('contrastRatio', () => {
  it('follows WCAG 2', () => {
    const black = oklchToLinear({ l: 0, c: 0, h: 0 })
    const white = oklchToLinear({ l: 1, c: 0, h: 0 })
    expect(contrastRatio(white, black)).toBeCloseTo(21, 5)
    expect(contrastRatio(black, white)).toBeCloseTo(21, 5)
    expect(contrastRatio(black, black)).toBe(1)
  })
})

describe('colour-vision simulation', () => {
  it('leaves greys unchanged', () => {
    const grey = oklchToLinear({ l: 0.6, c: 0, h: 0 })
    for (const vision of ['protanopia', 'deuteranopia', 'tritanopia'] as const) {
      const [r, g, b] = simulate(grey, vision)
      expect(r).toBeCloseTo(grey[0], 2)
      expect(g).toBeCloseTo(grey[1], 2)
      expect(b).toBeCloseTo(grey[2], 2)
    }
  })

  it('merges red and green for a deuteranope', () => {
    const red = oklchToLinear({ l: 0.6, c: 0.2, h: 30 })
    const green = oklchToLinear({ l: 0.6, c: 0.2, h: 140 })
    expect(distance(red, green, 'normal')).toBeGreaterThan(20)
    expect(distance(red, green, 'deuteranopia')).toBeLessThan(distance(red, green, 'normal') / 2)
  })
})

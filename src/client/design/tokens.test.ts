import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { SESSION_TYPES } from '#/domain/session-type'
import {
  CONFUSED,
  contrastRatio,
  DISTINCT,
  distance,
  isInSrgbGamut,
  type LinearRgb,
  type Oklch,
  oklchToLinear,
  parseOklch,
  VISIONS,
} from './color'

/**
 * Guards the palette written in src/styles.css: the decisions it encodes (AA contrasts, D-035;
 * distinct session types, D-055; an accent never confused with a type, D-056) cannot be broken by
 * a token edit without this test failing.
 */
const css = readFileSync(path.resolve(import.meta.dirname, '../../styles.css'), 'utf8')

/** Every `--color-*: oklch(...)` declaration (aliases such as the HR zones are `var()` and skipped). */
const declared = new Map<string, Oklch>()
for (const [, name, value] of css.matchAll(/--color-([\w-]+):\s*(oklch\([^)]*\))/g)) {
  const color = parseOklch(value)
  if (!color) throw new Error(`unreadable token --color-${name}: ${value}`)
  declared.set(name, color)
}

function token(name: string): LinearRgb {
  const value = declared.get(name)
  if (!value) throw new Error(`missing token --color-${name}`)
  return oklchToLinear(value)
}

const types = SESSION_TYPES.map((type) => ({ type, color: token(`type-${type}`) }))
const AA_TEXT = 4.5

describe('design tokens', () => {
  it('declares every colour in OKLCH inside the sRGB gamut', () => {
    expect([...declared.keys()]).toEqual(
      expect.arrayContaining(['bg', 'surface', 'ink', 'ink-2', 'ink-3', 'accent']),
    )
    for (const [name, color] of declared) {
      expect(isInSrgbGamut(color), `--color-${name} is outside sRGB`).toBe(true)
    }
  })

  it.each(['bg', 'surface', 'raised'])('keeps every text colour AA on %s', (ground) => {
    for (const name of [
      'ink',
      'ink-2',
      'ink-3',
      'accent',
      ...SESSION_TYPES.map((t) => `type-${t}`),
    ]) {
      const ratio = contrastRatio(token(name), token(ground))
      expect(
        ratio,
        `--color-${name} on --color-${ground}: ${ratio.toFixed(2)}`,
      ).toBeGreaterThanOrEqual(AA_TEXT)
    }
  })

  it('keeps the seven session types distinct with normal vision (D-055)', () => {
    for (const [i, a] of types.entries()) {
      for (const b of types.slice(i + 1)) {
        const d = distance(a.color, b.color)
        expect(d, `${a.type} / ${b.type}: ${d.toFixed(1)}`).toBeGreaterThanOrEqual(DISTINCT)
      }
    }
  })

  it('never confuses the accent with a session type, whatever the vision (D-056)', () => {
    for (const vision of VISIONS) {
      for (const { type, color } of types) {
        const d = distance(token('accent'), color, vision)
        expect(d, `accent / ${type} (${vision}): ${d.toFixed(2)}`).toBeGreaterThanOrEqual(CONFUSED)
      }
    }
  })
})

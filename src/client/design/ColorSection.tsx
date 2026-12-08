import { useMemo } from 'react'
import { formatNumber } from '#/client/format'
import { strings } from '#/client/strings'
import { TypeChip } from '#/client/ui/SessionType'
import { SESSION_TYPES, type SessionType } from '#/domain/session-type'
import { contrastRatio } from './color'
import { type ColorToken, formatOklch, readColorToken } from './live-tokens'
import { Note, Section, SubTitle } from './Section'

const NEUTRALS = ['bg', 'surface', 'raised', 'ink', 'ink-2', 'ink-3', 'rule', 'track'] as const
/** Grounds and decorative tokens carry no text: no contrast to report. */
const TEXT_NEUTRALS = new Set<string>(['ink', 'ink-2', 'ink-3'])

const ZONE_OF: Partial<Record<SessionType, string>> = {
  recovery: 'Z1',
  easy: 'Z2',
  hills: 'Z3',
  threshold: 'Z4',
  intervals: 'Z5',
}

function useTokens() {
  return useMemo(() => {
    const read = (name: string) => readColorToken(name)
    return {
      bg: read('bg'),
      surface: read('surface'),
      raised: read('raised'),
      accent: read('accent'),
      neutrals: NEUTRALS.map((name) => ({ name, token: read(name) })),
      types: SESSION_TYPES.map((type) => ({ type, token: read(`type-${type}`) })),
    }
  }, [])
}

function Swatch({ token, className = '' }: { token: ColorToken | null; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block size-9 shrink-0 rounded-md border border-rule ${className}`}
      style={{ background: token?.hex }}
    />
  )
}

function Contrasts({
  token,
  grounds,
}: {
  token: ColorToken | null
  grounds: (ColorToken | null)[]
}) {
  const t = strings.design.color
  if (!token || grounds.some((g) => !g)) return null
  const labels = [t.onBlack, t.onSurface, t.onCard]
  return (
    <span className="figures text-right text-body-s whitespace-nowrap">
      {(grounds as ColorToken[]).map((ground, index) => (
        <span key={ground.name} className="block">
          {formatNumber(contrastRatio(token.rgb, ground.rgb), 1)}{' '}
          <span className="text-ink-2">{labels[index]}</span>
        </span>
      ))}
    </span>
  )
}

function Values({ token }: { token: ColorToken | null }) {
  if (!token) return null
  return (
    <span className="figures block text-label text-ink-2">
      oklch({formatOklch(token.oklch)}) · {token.hex}
    </span>
  )
}

export function ColorSection() {
  const t = strings.design.color
  const { bg, surface, raised, accent, neutrals, types } = useTokens()
  const grounds = [bg, surface, raised]

  return (
    <Section
      id="color"
      title={t.title}
      status={[{ kind: 'validated', detail: 'D-055, D-056, D-058, D-059, D-061' }]}
    >
      <SubTitle>{t.types}</SubTitle>
      <div className="grid grid-cols-7 gap-0.5" aria-hidden="true">
        {types.map(({ type, token }) => (
          <div key={type}>
            <span className="block h-12" style={{ background: token?.hex }} />
            <span
              className="figures mt-0.5 flex h-5 items-center justify-center text-label font-semibold text-bg"
              style={{ background: ZONE_OF[type] ? token?.hex : undefined }}
            >
              {ZONE_OF[type]}
            </span>
          </div>
        ))}
      </div>
      <Note>{t.typesNote}</Note>
      <div className="mt-4 divide-y divide-rule border-y border-rule">
        {types.map(({ type, token }) => (
          <div key={type} className="flex items-center gap-3 py-2.5">
            <span className="min-w-0 flex-1">
              <TypeChip type={type} />
              <Values token={token} />
            </span>
            <Contrasts token={token} grounds={grounds} />
          </div>
        ))}
      </div>

      <SubTitle>{t.accent}</SubTitle>
      <div className="flex items-center gap-3">
        <Swatch token={accent} />
        <span className="min-w-0 flex-1">
          <span className="block">{t.accentName}</span>
          <Values token={accent} />
        </span>
        <Contrasts token={accent} grounds={grounds} />
      </div>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-body-s">
        {t.accentRules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ol>

      <SubTitle>{t.neutrals}</SubTitle>
      <div className="divide-y divide-rule border-y border-rule">
        {neutrals.map(({ name, token }) => (
          <div key={name} className="flex items-center gap-3 py-2.5">
            <Swatch token={token} />
            <span className="min-w-0 flex-1">
              <span className="block">{t.roles[name]}</span>
              <Values token={token} />
            </span>
            {TEXT_NEUTRALS.has(name) && <Contrasts token={token} grounds={grounds} />}
          </div>
        ))}
      </div>
      <Note>{t.neutralsNote}</Note>
      <Note>{t.measured}</Note>
    </Section>
  )
}

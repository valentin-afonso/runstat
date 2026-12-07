import { formatNumber } from '#/client/format'
import { strings } from '#/client/strings'
import { readCssVar } from './live-tokens'
import { Note, Section, SubTitle } from './Section'

/** Class names written in full so that Tailwind finds them. */
const SCALE = [
  { token: 'readout-xl', className: 'figures font-medium text-readout-xl' },
  { token: 'readout-l', className: 'figures font-medium text-readout-l' },
  { token: 'readout-m', className: 'figures font-medium text-readout-m' },
  { token: 'title-l', className: 'font-semibold text-title-l' },
  { token: 'title', className: 'font-semibold text-title' },
  { token: 'body', className: 'text-body' },
  { token: 'body-s', className: 'text-body-s' },
  { token: 'label', className: 'text-label' },
  { token: 'caption', className: 'text-caption' },
] as const

/** Durations whose digits differ in width: proportional figures drift, tabular ones line up. */
const LAP_TIMES = ['1:11:17', '0:48:09', '1:01:11', '0:59:58']

function sizeInPx(token: string): string {
  const rem = Number.parseFloat(readCssVar(`--text-${token}`))
  return Number.isFinite(rem) ? `${formatNumber(rem * 16)} px` : ''
}

export function TypographySection() {
  const t = strings.design.typography
  return (
    <Section
      id="typography"
      title={t.title}
      status={[
        { kind: 'validated', detail: 'D-054' },
        { kind: 'proposed', detail: `${t.scale}, ${t.weights.toLowerCase()}` },
      ]}
    >
      <SubTitle>{t.families}</SubTitle>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <p className="text-label text-ink-2">{t.textFace}</p>
          <p className="mt-1 text-title">{t.textSample}</p>
        </div>
        <div>
          <p className="text-label text-ink-2">{t.figuresFace}</p>
          <p className="figures mt-1 text-readout-l font-medium">42,3 · 5:43 · 1:44:37</p>
        </div>
      </div>

      <SubTitle>{t.weights}</SubTitle>
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 text-title">
        <span className="font-normal">Barlow 400</span>
        <span className="font-semibold">Barlow 600</span>
        <span className="figures font-medium">Semi Condensed 500</span>
        <span className="figures font-semibold">Semi Condensed 600</span>
      </div>
      <Note>{t.weightsNote}</Note>

      <SubTitle>{t.scale}</SubTitle>
      <div className="divide-y divide-rule border-y border-rule">
        {SCALE.map(({ token, className }) => (
          <div key={token} className="flex flex-wrap items-baseline justify-between gap-x-4 py-3">
            <span className={`min-w-0 ${className}`}>{t.samples[token]}</span>
            <span className="figures text-label whitespace-nowrap text-ink-2">
              {t.roles[token]} · {token} · {sizeInPx(token)}
            </span>
          </div>
        ))}
      </div>

      <SubTitle>{t.tabular}</SubTitle>
      <div className="grid max-w-sm grid-cols-2 gap-6 text-readout-m">
        <div>
          <p className="text-label text-ink-2">{t.proportional}</p>
          {LAP_TIMES.map((time) => (
            <p key={time} className="font-figures text-right">
              {time}
            </p>
          ))}
        </div>
        <div>
          <p className="text-label text-ink-2">{t.tabularLabel}</p>
          {LAP_TIMES.map((time) => (
            <p key={time} className="figures text-right">
              {time}
            </p>
          ))}
        </div>
      </div>
      <Note>{t.tabularNote}</Note>
    </Section>
  )
}

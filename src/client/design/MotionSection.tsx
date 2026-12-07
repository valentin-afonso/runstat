import {
  formatDuration,
  formatHoursMinutes,
  formatKm,
  formatNumber,
  formatPace,
  formatPercent,
} from '#/client/format'
import { strings } from '#/client/strings'
import { readCssVar } from './live-tokens'
import { Note, Section } from './Section'

function Rows({ rows }: { rows: readonly (readonly [string, string])[] }) {
  return (
    <dl className="mt-4 divide-y divide-rule border-y border-rule">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-4 py-2.5">
          <dt className="text-body-s text-ink-2">{label}</dt>
          <dd className="figures text-readout-m font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function MotionSection() {
  const t = strings.design.motion
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  return (
    <Section id="motion" title={t.title} status={[{ kind: 'proposed', detail: 'M1' }]}>
      <Note>{t.note}</Note>
      <Rows
        rows={[
          [t.fast, readCssVar('--motion-fast')],
          [t.base, readCssVar('--motion-base')],
          [t.ease, readCssVar('--ease-instrument').replace('cubic-bezier', '')],
          ...(reduced ? [[t.reduced, '0ms'] as const] : []),
        ]}
      />
    </Section>
  )
}

export function FormatsSection() {
  const t = strings.design.formats
  const u = strings.units
  return (
    <Section id="formats" title={t.title} status={[{ kind: 'validated', detail: 'D-021, D-054' }]}>
      <Note>{t.note}</Note>
      <Rows
        rows={[
          [t.distance, `${formatKm(42.27)} ${u.km}`],
          [t.pace, `${formatPace(343)} ${u.perKm}`],
          [t.duration, formatDuration(6277)],
          [t.longDuration, formatHoursMinutes(12360)],
          [t.percent, formatPercent(0.81)],
          [t.thousands, `${formatNumber(12345)} ${u.meters}`],
        ]}
      />
    </Section>
  )
}

export function NextSection() {
  const t = strings.design.next
  return (
    <Section id="next" title={t.title} status={[{ kind: 'proposed', detail: 'M1' }]}>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-body-s text-ink-2">
        {t.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Section>
  )
}

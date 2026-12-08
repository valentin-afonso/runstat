import { createFileRoute } from '@tanstack/react-router'
import { parseWeekId } from '#/client/mockups/calendar'
import { WeeksMockup } from '#/client/mockups/WeeksMockup'

/** The open week lives in the URL, as in `/weeks?week=2026-W48` (D-038): back closes the sheet. */
export const Route = createFileRoute('/mockups/weeks')({
  validateSearch: (search: Record<string, unknown>): { week?: string } => ({
    week: typeof search.week === 'string' && parseWeekId(search.week) ? search.week : undefined,
  }),
  component: WeeksMockup,
})

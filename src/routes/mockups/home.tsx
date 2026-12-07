import { createFileRoute } from '@tanstack/react-router'
import { HOME_VARIANTS, HomeMockup, type HomeVariant } from '#/client/mockups/HomeMockup'

const isVariant = (value: unknown): value is HomeVariant =>
  HOME_VARIANTS.includes(value as HomeVariant)

/**
 * The variant lives in the URL (`?variant=b`), so each one can be opened and shared directly.
 * Optional, so that links to the screen need not choose one: A is shown by default.
 */
export const Route = createFileRoute('/mockups/home')({
  validateSearch: (search: Record<string, unknown>): { variant?: HomeVariant } =>
    isVariant(search.variant) ? { variant: search.variant } : {},
  component: HomeRoute,
})

function HomeRoute() {
  const { variant = 'a' } = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <HomeMockup
      variant={variant}
      onVariantChange={(next) => navigate({ search: { variant: next }, replace: true })}
    />
  )
}

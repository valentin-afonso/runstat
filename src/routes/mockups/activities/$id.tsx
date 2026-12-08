import { createFileRoute } from '@tanstack/react-router'
import { ActivityMockup } from '#/client/mockups/ActivityMockup'

/** Session page, as `/activities/$id` will be (features.md): pushed from the week sheet (D-038). */
export const Route = createFileRoute('/mockups/activities/$id')({ component: ActivityRoute })

function ActivityRoute() {
  const { id } = Route.useParams()
  // Keyed by session: going from one session to another starts afresh (cursor, laps view).
  return <ActivityMockup key={id} id={id} />
}

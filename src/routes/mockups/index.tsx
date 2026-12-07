import { createFileRoute } from '@tanstack/react-router'
import { MockupsIndex } from '#/client/mockups/MockupsIndex'

/** M1 mockups (D-060): real routes on frozen fictitious data, no personal data. */
export const Route = createFileRoute('/mockups/')({ component: MockupsIndex })

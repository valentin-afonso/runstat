import { createFileRoute } from '@tanstack/react-router'
import { DesignSystemPage } from '#/client/design/DesignSystemPage'

/** Design system page (D-057), public like the rest of the shell: it holds no personal data. */
export const Route = createFileRoute('/design')({ component: DesignSystemPage })

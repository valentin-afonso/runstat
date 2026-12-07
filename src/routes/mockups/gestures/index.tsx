import { createFileRoute } from '@tanstack/react-router'
import { GesturesTest } from '#/client/mockups/GesturesTest'

/** Device check for H-24 (native gestures on iOS). */
export const Route = createFileRoute('/mockups/gestures/')({ component: GesturesTest })

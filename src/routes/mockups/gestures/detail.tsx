import { createFileRoute } from '@tanstack/react-router'
import { GesturesDetail } from '#/client/mockups/GesturesTest'

export const Route = createFileRoute('/mockups/gestures/detail')({ component: GesturesDetail })

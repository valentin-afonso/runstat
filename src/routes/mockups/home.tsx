import { createFileRoute } from '@tanstack/react-router'
import { HomeMockup } from '#/client/mockups/HomeMockup'

export const Route = createFileRoute('/mockups/home')({ component: HomeMockup })

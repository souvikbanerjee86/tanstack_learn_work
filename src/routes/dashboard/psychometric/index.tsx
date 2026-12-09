import { createFileRoute } from '@tanstack/react-router'
import { PsychometricHub } from '@/components/web/psychometric-hub'
import {
  psychometricQuestionsQueryOptions,
  psychometricTemplatesQueryOptions,
} from '@/lib/psychometric-server'

export const Route = createFileRoute('/dashboard/psychometric/')({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(psychometricTemplatesQueryOptions()),
      context.queryClient.ensureQueryData(psychometricQuestionsQueryOptions()),
    ])
  },
  component: PsychometricHub,
})

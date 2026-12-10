import { createServerFn } from '@tanstack/react-start'
import { queryOptions } from '@tanstack/react-query'
import { GoogleAuth } from 'google-auth-library'
import { API_PATH } from './api-path'
import type {
  PsychometricQuestion,
  PsychometricResult,
  PsychometricTemplate,
} from './psychometric-types'
import {
  psychometricAssignmentSchema,
  psychometricQuestionSchema,
  psychometricTemplateSchema,
} from '@/schemas/psychometric'

const googleAuth = new GoogleAuth()

async function getAuthHeaders(
  audience: string,
  extra: Record<string, string> = {},
): Promise<Record<string, string>> {
  try {
    const client = await googleAuth.getIdTokenClient(audience)
    const headers = await client.getRequestHeaders()
    const authHeader = headers.get('Authorization')
    return authHeader ? { ...extra, Authorization: authHeader } : extra
  } catch {
    return extra
  }
}

const FALLBACK_TEMPLATES: PsychometricTemplate[] = [
  {
    id: 'tpl-big5-eng',
    name: 'Engineering Leadership & Big Five',
    framework: 'BIG_FIVE',
    timeLimitMinutes: 20,
    isActive: true,
    questionCount: 25,
    updatedAt: '2026-12-01',
    traits: [
      { id: 't-openness', name: 'Openness', weight: 20, benchmarkScore: 75 },
      { id: 't-consc', name: 'Conscientiousness', weight: 30, benchmarkScore: 82 },
      { id: 't-extra', name: 'Extraversion', weight: 15, benchmarkScore: 65 },
      { id: 't-agree', name: 'Agreeableness', weight: 15, benchmarkScore: 72 },
      { id: 't-stab', name: 'Emotional Stability', weight: 20, benchmarkScore: 78 },
    ],
  },
  {
    id: 'tpl-sjt-prod',
    name: 'Product & Stakeholder SJT',
    framework: 'SJT',
    timeLimitMinutes: 15,
    isActive: true,
    questionCount: 12,
    updatedAt: '2026-11-28',
    traits: [
      { id: 't-decision', name: 'Decision Quality', weight: 40, benchmarkScore: 80 },
      { id: 't-collab', name: 'Stakeholder Empathy', weight: 35, benchmarkScore: 76 },
      { id: 't-prior', name: 'Prioritization', weight: 25, benchmarkScore: 78 },
    ],
  },
]

const FALLBACK_QUESTIONS: PsychometricQuestion[] = [
  {
    id: 'q-1',
    templateId: 'tpl-big5-eng',
    prompt: 'I prefer to establish a clear, step-by-step plan before starting a complex technical task.',
    type: 'likert',
    traitId: 't-consc',
    reverseScored: false,
    options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'],
  },
  {
    id: 'q-2',
    templateId: 'tpl-big5-eng',
    prompt: 'When a production incident occurs, I remain calm and focus on isolating the root cause.',
    type: 'likert',
    traitId: 't-stab',
    reverseScored: false,
    options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'],
  },
  {
    id: 'q-3',
    templateId: 'tpl-sjt-prod',
    prompt: 'A key stakeholder requests a scope change two days before release. What is your first action?',
    type: 'sjt',
    traitId: 't-prior',
    reverseScored: false,
    options: [
      'Assess impact on timeline & quality and present trade-offs',
      'Accept immediately to keep the stakeholder happy',
      'Reject without discussion to protect the sprint',
      'Defer to engineering without context',
    ],
  },
]

export const getPsychometricTemplatesFn = createServerFn({ method: 'GET' }).handler(
  async (): Promise<PsychometricTemplate[]> => {
    try {
      const baseUrl = API_PATH.PSYCHOMETRIC_TEMPLATES.GET_BASE_URL
      const url = `${baseUrl}${API_PATH.PSYCHOMETRIC_TEMPLATES.PATH_URL}`
      const headers = await getAuthHeaders(baseUrl)
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(2500) })
      if (!res.ok) return FALLBACK_TEMPLATES
      return (await res.json()) as PsychometricTemplate[]
    } catch {
      return FALLBACK_TEMPLATES
    }
  },
)

export const getPsychometricQuestionsFn = createServerFn({ method: 'GET' }).handler(
  async (): Promise<PsychometricQuestion[]> => {
    try {
      const baseUrl = API_PATH.PSYCHOMETRIC_QUESTIONS.GET_BASE_URL
      const url = `${baseUrl}${API_PATH.PSYCHOMETRIC_QUESTIONS.PATH_URL}`
      const headers = await getAuthHeaders(baseUrl)
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(2500) })
      if (!res.ok) return FALLBACK_QUESTIONS
      return (await res.json()) as PsychometricQuestion[]
    } catch {
      return FALLBACK_QUESTIONS
    }
  },
)

export const createPsychometricTemplateFn = createServerFn({ method: 'POST' })
  .inputValidator(psychometricTemplateSchema)
  .handler(async ({ data }) => {
    const baseUrl = API_PATH.PSYCHOMETRIC_TEMPLATES.GET_BASE_URL
    const url = `${baseUrl}${API_PATH.PSYCHOMETRIC_TEMPLATES.PATH_URL}`
    try {
      const headers = await getAuthHeaders(baseUrl, { 'Content-Type': 'application/json' })
      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(4000),
      })
      if (!res.ok) throw new Error('Failed to save template')
      return await res.json()
    } catch {
      return { id: `tpl-${Date.now()}`, ...data, questionCount: 0 }
    }
  })

export const createPsychometricQuestionFn = createServerFn({ method: 'POST' })
  .inputValidator(psychometricQuestionSchema)
  .handler(async ({ data }) => {
    const baseUrl = API_PATH.PSYCHOMETRIC_QUESTIONS.GET_BASE_URL
    const url = `${baseUrl}${API_PATH.PSYCHOMETRIC_QUESTIONS.PATH_URL}`
    try {
      const headers = await getAuthHeaders(baseUrl, { 'Content-Type': 'application/json' })
      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(4000),
      })
      if (!res.ok) throw new Error('Failed to save question')
      return await res.json()
    } catch {
      return { id: `q-${Date.now()}`, ...data }
    }
  })

export const savePsychometricAssignmentFn = createServerFn({ method: 'POST' })
  .inputValidator(psychometricAssignmentSchema)
  .handler(async ({ data }) => {
    const baseUrl = API_PATH.PSYCHOMETRIC_ASSIGNMENTS.GET_BASE_URL
    const url = `${baseUrl}${API_PATH.PSYCHOMETRIC_ASSIGNMENTS.PATH_URL}`
    try {
      const headers = await getAuthHeaders(baseUrl, { 'Content-Type': 'application/json' })
      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(4000),
      })
      if (!res.ok) throw new Error('Failed to save assignment')
      return await res.json()
    } catch {
      return { ok: true, ...data }
    }
  })

export const getPsychometricResultFn = createServerFn({ method: 'GET' })
  .inputValidator((interviewId: string) => interviewId)
  .handler(async ({ data: interviewId }): Promise<PsychometricResult | null> => {
    try {
      const baseUrl = API_PATH.PSYCHOMETRIC_RESULTS.GET_BASE_URL
      const url = `${baseUrl}${API_PATH.PSYCHOMETRIC_RESULTS.PATH_URL}/${interviewId}`
      const headers = await getAuthHeaders(baseUrl)
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(2500) })
      if (!res.ok) return null
      return (await res.json()) as PsychometricResult
    } catch {
      return null
    }
  })

export const psychometricTemplatesQueryOptions = () =>
  queryOptions({
    queryKey: ['psychometric-templates'],
    queryFn: () => getPsychometricTemplatesFn(),
  })

export const psychometricQuestionsQueryOptions = () =>
  queryOptions({
    queryKey: ['psychometric-questions'],
    queryFn: () => getPsychometricQuestionsFn(),
  })

import { z } from 'zod'

export const psychometricTraitSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2, 'Trait name is required'),
  weight: z.number().min(0).max(100),
  benchmarkScore: z.number().min(0).max(100),
  description: z.string().optional(),
})

export const psychometricTemplateSchema = z.object({
  name: z.string().min(3, 'Template name must be at least 3 characters'),
  framework: z.enum(['BIG_FIVE', 'SJT', 'WORK_STYLE', 'COGNITIVE']),
  timeLimitMinutes: z.number().min(5).max(120),
  isActive: z.boolean().default(true),
  traits: z.array(psychometricTraitSchema).min(1, 'At least one trait is required'),
})

export const psychometricQuestionSchema = z.object({
  templateId: z.string().min(1, 'Template is required'),
  prompt: z.string().min(10, 'Question prompt must be at least 10 characters'),
  type: z.enum(['likert', 'forced_choice', 'sjt']),
  traitId: z.string().min(1, 'Trait mapping is required'),
  reverseScored: z.boolean().default(false),
  options: z.array(z.string().min(1)).min(2, 'At least 2 options are required'),
  expectedOptionIndex: z.number().int().min(0).optional(),
})

export const psychometricAssignmentSchema = z.object({
  targetType: z.enum(['JOB', 'CANDIDATE']),
  targetId: z.string().min(1, 'Target ID is required'),
  enabled: z.boolean(),
  templateId: z.string().optional(),
  timeLimitMinutes: z.number().min(5).max(120).optional(),
})

export type PsychometricTraitInput = z.infer<typeof psychometricTraitSchema>
export type PsychometricTemplateInput = z.infer<typeof psychometricTemplateSchema>
export type PsychometricQuestionInput = z.infer<typeof psychometricQuestionSchema>
export type PsychometricAssignmentInput = z.infer<typeof psychometricAssignmentSchema>

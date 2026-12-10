export type PsychometricFramework = 'BIG_FIVE' | 'SJT' | 'WORK_STYLE' | 'COGNITIVE'
export type PsychometricQuestionType = 'likert' | 'forced_choice' | 'sjt'

export interface PsychometricTrait {
  id: string
  name: string
  weight: number
  benchmarkScore: number
  description?: string
}

export interface PsychometricTemplate {
  id: string
  name: string
  framework: PsychometricFramework
  timeLimitMinutes: number
  isActive: boolean
  traits: PsychometricTrait[]
  questionCount?: number
  updatedAt?: string
}

export interface PsychometricQuestion {
  id: string
  templateId: string
  prompt: string
  type: PsychometricQuestionType
  traitId: string
  reverseScored: boolean
  options: string[]
}

export interface PsychometricTraitResult {
  traitId: string
  traitName: string
  score: number
  benchmark: number
  percentile?: number
}

export interface PsychometricQuestionResponse {
  questionId: string
  prompt: string
  type: PsychometricQuestionType
  traitName: string
  selectedOptionIndex: number
  selectedOptionText: string
  expectedOptionIndex?: number | null
  expectedOptionText?: string | null
  isCorrect?: boolean | null
}

export interface PsychometricResult {
  interviewId: string
  candidateEmail: string
  templateId: string
  templateName: string
  overallFitScore: number
  completedAt: string
  consistencyFlag: 'CONSISTENT' | 'LOW_VARIANCE' | 'SPEEDING_DETECTED'
  traitResults: PsychometricTraitResult[]
  questionResponses?: PsychometricQuestionResponse[]
  summary?: string
}

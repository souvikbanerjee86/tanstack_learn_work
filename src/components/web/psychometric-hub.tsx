import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  BrainCircuitIcon,
  CheckCircle2Icon,
  ClockIcon,
  FileQuestionIcon,
  LayersIcon,
  PlusIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  Trash2Icon,
} from 'lucide-react'
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  createPsychometricQuestionFn,
  createPsychometricTemplateFn,
  generatePsychometricQuestionFn,
  psychometricQuestionsQueryOptions,
  psychometricTemplatesQueryOptions,
  savePsychometricAssignmentFn,
} from '@/lib/psychometric-server'
import type {
  PsychometricFramework,
  PsychometricQuestionType,
  PsychometricTemplate,
} from '@/lib/psychometric-types'

export function PsychometricHub() {
  const queryClient = useQueryClient()
  const { data: templates = [], isLoading: loadingTemplates } = useQuery(
    psychometricTemplatesQueryOptions(),
  )
  const { data: questions = [], isLoading: loadingQuestions } = useQuery(
    psychometricQuestionsQueryOptions(),
  )

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    templates[0]?.id ?? 'tpl-big5-eng',
  )
  const [activeTab, setActiveTab] = useState<
    'templates' | 'questions' | 'benchmarks' | 'assignments'
  >('templates')
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false)
  const [questionDialogOpen, setQuestionDialogOpen] = useState(false)

  // New template form state
  const [tplName, setTplName] = useState('')
  const [tplFramework, setTplFramework] =
    useState<PsychometricFramework>('BIG_FIVE')
  const [tplTimeLimit, setTplTimeLimit] = useState(20)

  // New question form state
  const [qPrompt, setQPrompt] = useState('')
  const [qType, setQType] = useState<PsychometricQuestionType>('likert')
  const [qTraitId, setQTraitId] = useState('t-consc')
  const [qOptions, setQOptions] = useState<string[]>([
    'Strongly Disagree',
    'Disagree',
    'Neutral',
    'Agree',
    'Strongly Agree',
  ])
  const [qExpectedIdx, setQExpectedIdx] = useState<number | null>(null)
  const [qReverseScored, setQReverseScored] = useState(false)

  // Assignment form state
  const [assignTargetType, setAssignTargetType] = useState<'JOB' | 'CANDIDATE'>('JOB')
  const [assignTargetId, setAssignTargetId] = useState('')
  const [assignEnabled, setAssignEnabled] = useState(true)

  const createTemplateMutation = useMutation({
    mutationFn: createPsychometricTemplateFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['psychometric-templates'] })
      toast.success('Psychometric template saved')
      setTemplateDialogOpen(false)
      setTplName('')
    },
    onError: () => toast.error('Failed to save template'),
  })

  const createQuestionMutation = useMutation({
    mutationFn: createPsychometricQuestionFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['psychometric-questions'] })
      toast.success('Psychometric question added')
      setQuestionDialogOpen(false)
      setQPrompt('')
    },
    onError: () => toast.error('Failed to add question'),
  })

  const saveAssignmentMutation = useMutation({
    mutationFn: savePsychometricAssignmentFn,
    onSuccess: () => {
      toast.success('Psychometric assignment saved')
      setAssignTargetId('')
    },
    onError: () => toast.error('Failed to save assignment'),
  })

  const generateQuestionMutation = useMutation({
    mutationFn: generatePsychometricQuestionFn,
    onSuccess: (res) => {
      setQPrompt(res.prompt)
      setQOptions(res.options)
      setQExpectedIdx(
        typeof res.expectedOptionIndex === 'number'
          ? res.expectedOptionIndex
          : null,
      )
      toast.success('AI generated question & choices')
    },
    onError: () => toast.error('Failed to generate question with AI'),
  })

  const activeTemplate: PsychometricTemplate | undefined =
    templates.find((t) => t.id === selectedTemplateId) ?? templates[0]

  const filteredQuestions = questions.filter(
    (q) => !activeTemplate || q.templateId === activeTemplate.id,
  )

  const radarData =
    activeTemplate?.traits.map((t) => ({
      trait: t.name,
      benchmark: t.benchmarkScore,
      weight: t.weight,
    })) ?? []

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BrainCircuitIcon className="h-6 w-6 text-primary" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
              Behavioral & Cognitive Assessment
            </span>
          </div>
          <h1 className="font-heading font-black tracking-tight text-2xl sm:text-3xl text-foreground">
            Psychometric Analysis
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Configure personality frameworks, situational judgment items, and
            role benchmarks without altering standard interview flows.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Dialog
            open={templateDialogOpen}
            onOpenChange={setTemplateDialogOpen}
          >
            <DialogTrigger asChild>
              <Button className="active:scale-[0.98] transition-transform">
                <PlusIcon className="h-4 w-4 mr-2" />
                New Template
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-morphism sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="font-heading">
                  Create Psychometric Template
                </DialogTitle>
                <DialogDescription>
                  Define a framework and time limit for candidate assessments.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-2">
                <div className="grid gap-2">
                  <Label htmlFor="tpl-name">Template Name</Label>
                  <Input
                    id="tpl-name"
                    placeholder="e.g., Senior Backend Big Five"
                    value={tplName}
                    onChange={(e) => setTplName(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Framework</Label>
                    <Select
                      value={tplFramework}
                      onValueChange={(v) =>
                        setTplFramework(v as PsychometricFramework)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="BIG_FIVE">Big Five</SelectItem>
                        <SelectItem value="SJT">Situational Judgment</SelectItem>
                        <SelectItem value="WORK_STYLE">Work Style</SelectItem>
                        <SelectItem value="COGNITIVE">Cognitive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="tpl-time">Time Limit (min)</Label>
                    <Input
                      id="tpl-time"
                      type="number"
                      min={5}
                      max={120}
                      value={tplTimeLimit}
                      onChange={(e) =>
                        setTplTimeLimit(Number(e.target.value) || 20)
                      }
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  disabled={
                    tplName.trim().length < 3 ||
                    createTemplateMutation.isPending
                  }
                  onClick={() =>
                    createTemplateMutation.mutate({
                      data: {
                        name: tplName.trim(),
                        framework: tplFramework,
                        timeLimitMinutes: tplTimeLimit,
                        isActive: true,
                        traits: [
                          {
                            id: 't-default',
                            name: 'Core Fit',
                            weight: 100,
                            benchmarkScore: 75,
                          },
                        ],
                      },
                    })
                  }
                >
                  Save Template
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="glass-card">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
              Active Templates
            </CardTitle>
            <LayersIcon className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="font-heading font-black text-2xl tracking-tighter text-foreground">
              {loadingTemplates ? '—' : templates.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Ready for job & candidate assignment
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
              Question Bank Items
            </CardTitle>
            <FileQuestionIcon className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="font-heading font-black text-2xl tracking-tighter text-foreground">
              {loadingQuestions ? '—' : questions.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Likert, forced-choice & SJT prompts
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card sm:col-span-2 lg:col-span-1">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
              Backend Status
            </CardTitle>
            <CheckCircle2Icon className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="font-heading font-bold text-lg text-foreground">
              FastAPI + Firestore
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Additive mode (non-breaking)
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <div className="w-full space-y-4">
        <div className="inline-flex w-full sm:w-auto rounded-lg bg-muted/60 p-1 gap-1">
          {(
            [
              { id: 'templates', label: 'Templates' },
              { id: 'questions', label: 'Question Bank' },
              { id: 'benchmarks', label: 'Trait Benchmarks' },
              { id: 'assignments', label: 'Assignments' },
            ] as const
          ).map((tab) => (
            <Button
              key={tab.id}
              type="button"
              size="sm"
              variant={activeTab === tab.id ? 'default' : 'ghost'}
              onClick={() => setActiveTab(tab.id)}
              className="flex-1 sm:flex-initial active:scale-[0.98] transition-transform"
            >
              {tab.label}
            </Button>
          ))}
        </div>

        {activeTab === 'templates' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map((tpl) => {
              const isSelected = activeTemplate?.id === tpl.id
              return (
                <Card
                  key={tpl.id}
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  className={`glass-card cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 ${
                    isSelected ? 'ring-2 ring-primary/60' : ''
                  }`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <CardTitle className="font-heading font-bold text-lg text-foreground">
                          {tpl.name}
                        </CardTitle>
                        <CardDescription className="mt-1 flex flex-wrap items-center gap-2">
                          <Badge variant="secondary">{tpl.framework}</Badge>
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <ClockIcon className="h-3.5 w-3.5" />
                            {tpl.timeLimitMinutes}m
                          </span>
                        </CardDescription>
                      </div>
                      <Badge variant={tpl.isActive ? 'default' : 'outline'}>
                        {tpl.isActive ? 'Active' : 'Draft'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-1.5">
                      {tpl.traits.map((trait) => (
                        <Badge
                          key={trait.id}
                          variant="outline"
                          className="text-xs font-normal"
                        >
                          {trait.name} ({trait.weight}%)
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {activeTab === 'questions' && (
          <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Showing items for{' '}
              <span className="font-medium text-foreground">
                {activeTemplate?.name ?? 'All Templates'}
              </span>
            </p>
            <Dialog
              open={questionDialogOpen}
              onOpenChange={setQuestionDialogOpen}
            >
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className="active:scale-[0.98] transition-transform"
                >
                  <PlusIcon className="h-4 w-4 mr-1.5" />
                  Add Question
                </Button>
              </DialogTrigger>
              <DialogContent className="glass-morphism sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="font-heading">
                    Add Psychometric Item
                  </DialogTitle>
                  <DialogDescription>
                    Attach a new item to {activeTemplate?.name}.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-2 max-h-[70vh] overflow-y-auto pr-1">
                  <div className="grid gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor="q-prompt">Prompt</Label>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        disabled={generateQuestionMutation.isPending}
                        onClick={() => {
                          const traitName =
                            activeTemplate?.traits.find((t) => t.id === qTraitId)
                              ?.name ?? 'Core Fit'
                          generateQuestionMutation.mutate({
                            data: {
                              framework: activeTemplate?.framework ?? 'BIG_FIVE',
                              traitName,
                              type: qType,
                            },
                          })
                        }}
                        className="h-7 text-xs active:scale-[0.98] transition-transform"
                      >
                        <SparklesIcon className="h-3.5 w-3.5 mr-1.5 text-primary" />
                        {generateQuestionMutation.isPending
                          ? 'Generating...'
                          : 'Generate with AI'}
                      </Button>
                    </div>
                    <Input
                      id="q-prompt"
                      placeholder="Enter statement or scenario..."
                      value={qPrompt}
                      onChange={(e) => setQPrompt(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>Item Type</Label>
                      <Select
                        value={qType}
                        onValueChange={(v) =>
                          setQType(v as PsychometricQuestionType)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="likert">Likert Scale</SelectItem>
                          <SelectItem value="forced_choice">
                            Forced Choice
                          </SelectItem>
                          <SelectItem value="sjt">
                            Situational Judgment
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label>Target Trait</Label>
                      <Select value={qTraitId} onValueChange={setQTraitId}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {(activeTemplate?.traits ?? []).map((t) => (
                            <SelectItem key={t.id} value={t.id}>
                              {t.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <div className="flex items-center justify-between">
                      <Label>Choices (select radio if there is a best answer)</Label>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs"
                        onClick={() => setQOptions([...qOptions, ''])}
                      >
                        <PlusIcon className="h-3.5 w-3.5 mr-1" />
                        Add Choice
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {qOptions.map((opt, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="expected-choice"
                            title="Mark as expected/best answer"
                            checked={qExpectedIdx === idx}
                            onChange={() =>
                              setQExpectedIdx(qExpectedIdx === idx ? null : idx)
                            }
                            className="h-4 w-4 accent-primary shrink-0"
                          />
                          <Input
                            value={opt}
                            placeholder={`Choice ${idx + 1}`}
                            onChange={(e) => {
                              const next = [...qOptions]
                              next[idx] = e.target.value
                              setQOptions(next)
                            }}
                          />
                          {qOptions.length > 2 && (
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                              onClick={() => {
                                setQOptions(qOptions.filter((_, i) => i !== idx))
                                if (qExpectedIdx === idx) setQExpectedIdx(null)
                              }}
                            >
                              <Trash2Icon className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-2">
                      <input
                        id="q-reverse"
                        type="checkbox"
                        checked={qReverseScored}
                        onChange={(e) => setQReverseScored(e.target.checked)}
                        className="h-4 w-4 accent-primary"
                      />
                      <Label htmlFor="q-reverse">Reverse Scored (Likert)</Label>
                    </div>
                    {qExpectedIdx !== null && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs text-muted-foreground"
                        onClick={() => setQExpectedIdx(null)}
                      >
                        Clear Best Answer
                      </Button>
                    )}
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    disabled={
                      qPrompt.trim().length < 10 ||
                      qOptions.filter((o) => o.trim()).length < 2 ||
                      createQuestionMutation.isPending
                    }
                    onClick={() => {
                      const cleanOptions = qOptions
                        .map((o) => o.trim())
                        .filter(Boolean)
                      createQuestionMutation.mutate({
                        data: {
                          templateId: activeTemplate?.id ?? 'tpl-big5-eng',
                          prompt: qPrompt.trim(),
                          type: qType,
                          traitId: qTraitId,
                          reverseScored: qReverseScored,
                          options: cleanOptions,
                          expectedOptionIndex:
                            qExpectedIdx !== null ? qExpectedIdx : undefined,
                        },
                      })
                    }}
                  >
                    Save Question
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-3">
            {filteredQuestions.map((q, idx) => (
              <Card key={q.id} className="glass-card">
                <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-muted-foreground">
                        #{idx + 1}
                      </span>
                      <Badge variant="secondary" className="uppercase text-[10px]">
                        {q.type}
                      </Badge>
                    </div>
                    <p className="text-sm font-medium text-foreground">
                      {q.prompt}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          </div>
        )}

        {activeTab === 'benchmarks' && (
          <div>
          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center gap-2">
                <SlidersHorizontalIcon className="h-5 w-5 text-primary" />
                <CardTitle className="font-heading text-lg">
                  {activeTemplate?.name ?? 'Template'} — Trait Benchmarks
                </CardTitle>
              </div>
              <CardDescription>
                Target benchmark scores (0–100) used to evaluate candidate fit.
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid className="stroke-border" />
                  <PolarAngleAxis
                    dataKey="trait"
                    tick={{ fill: 'currentColor', fontSize: 12 }}
                  />
                  <PolarRadiusAxis domain={[0, 100]} />
                  <Radar
                    name="Benchmark"
                    dataKey="benchmark"
                    stroke="hsl(var(--primary))"
                    fill="hsl(var(--primary))"
                    fillOpacity={0.25}
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
        )}

        {activeTab === 'assignments' && (
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="font-heading text-lg">
                Assign Template to Job or Candidate
              </CardTitle>
              <CardDescription>
                Attach{' '}
                <span className="font-medium text-foreground">
                  {activeTemplate?.name ?? 'selected template'}
                </span>{' '}
                to a Job ID or Candidate Email.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 max-w-xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Target Type</Label>
                  <Select
                    value={assignTargetType}
                    onValueChange={(v) =>
                      setAssignTargetType(v as 'JOB' | 'CANDIDATE')
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="JOB">Job</SelectItem>
                      <SelectItem value="CANDIDATE">Candidate</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="assign-id">
                    {assignTargetType === 'JOB' ? 'Job ID' : 'Candidate Email'}
                  </Label>
                  <Input
                    id="assign-id"
                    placeholder={
                      assignTargetType === 'JOB'
                        ? 'e.g., job-123'
                        : 'candidate@example.com'
                    }
                    value={assignTargetId}
                    onChange={(e) => setAssignTargetId(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="assign-enabled"
                  type="checkbox"
                  checked={assignEnabled}
                  onChange={(e) => setAssignEnabled(e.target.checked)}
                  className="h-4 w-4 accent-primary"
                />
                <Label htmlFor="assign-enabled">
                  Enable Psychometric Assessment
                </Label>
              </div>
              <div>
                <Button
                  disabled={
                    !assignTargetId.trim() ||
                    saveAssignmentMutation.isPending
                  }
                  onClick={() =>
                    saveAssignmentMutation.mutate({
                      data: {
                        targetType: assignTargetType,
                        targetId: assignTargetId.trim(),
                        enabled: assignEnabled,
                        templateId: activeTemplate?.id,
                        timeLimitMinutes: activeTemplate?.timeLimitMinutes,
                      },
                    })
                  }
                  className="active:scale-[0.98] transition-transform"
                >
                  Save Assignment
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

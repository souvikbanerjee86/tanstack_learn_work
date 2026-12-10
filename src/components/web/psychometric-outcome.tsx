import { useQuery } from '@tanstack/react-query'
import {
  BrainCircuitIcon,
  CheckCircle2Icon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  XCircleIcon,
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
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { getPsychometricResultFn } from '@/lib/psychometric-server'

export function PsychometricOutcome({ interviewId }: { interviewId: string }) {
  const { data: result } = useQuery({
    queryKey: ['psychometric-result', interviewId],
    queryFn: () => getPsychometricResultFn({ data: interviewId }),
  })

  if (!result) return null

  const radarData = result.traitResults.map((t) => ({
    trait: t.traitName,
    score: t.score,
    benchmark: t.benchmark,
  }))

  const isConsistent = result.consistencyFlag === 'CONSISTENT'

  return (
    <Card className="glass-card">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <BrainCircuitIcon className="h-5 w-5 text-primary" />
            <CardTitle className="font-heading text-lg">
              Psychometric Profile — {result.templateName}
            </CardTitle>
          </div>
          <CardDescription className="mt-1">
            {result.summary ?? 'Candidate behavioral & cognitive trait fit'}
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="default" className="font-heading font-bold">
            Fit: {result.overallFitScore}%
          </Badge>
          <Badge
            variant={isConsistent ? 'secondary' : 'destructive'}
            className="inline-flex items-center gap-1"
          >
            {isConsistent ? (
              <ShieldCheckIcon className="h-3.5 w-3.5" />
            ) : (
              <ShieldAlertIcon className="h-3.5 w-3.5" />
            )}
            {result.consistencyFlag}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
        {radarData.length >= 3 ? (
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid className="stroke-border" />
                <PolarAngleAxis
                  dataKey="trait"
                  tick={{ fill: 'currentColor', fontSize: 11 }}
                />
                <PolarRadiusAxis domain={[0, 100]} />
                <Radar
                  name="Candidate"
                  dataKey="score"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                  fillOpacity={0.3}
                />
                <Radar
                  name="Benchmark"
                  dataKey="benchmark"
                  stroke="hsl(var(--muted-foreground))"
                  fill="hsl(var(--muted-foreground))"
                  fillOpacity={0.1}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="space-y-3">
            {result.traitResults.map((t) => (
              <div key={t.traitId} className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-foreground">{t.traitName}</span>
                  <span className="font-mono text-muted-foreground">
                    {t.score}% / {t.benchmark}% target
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${Math.min(100, Math.max(0, t.score))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="space-y-2">
          {result.traitResults.map((t) => (
            <div
              key={t.traitId}
              className="flex items-center justify-between rounded-lg border border-border/20 bg-card/40 px-3 py-2 text-sm"
            >
              <span className="font-medium text-foreground">{t.traitName}</span>
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-foreground font-bold">{t.score}%</span>
                <span className="text-muted-foreground">
                  (Target: {t.benchmark}%)
                </span>
              </div>
            </div>
          ))}
        </div>

        {(result.questionResponses?.length ?? 0) > 0 && (
          <div className="lg:col-span-2 space-y-3 pt-4 border-t border-border/20">
            <h4 className="text-xs font-black uppercase tracking-[0.15em] text-muted-foreground">
              Candidate Question Responses
            </h4>
            <div className="grid gap-2.5">
              {result.questionResponses?.map((qr, idx) => (
                <div
                  key={qr.questionId}
                  className="rounded-lg border border-border/20 bg-card/40 p-3 space-y-1.5 text-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-foreground">
                      <span className="font-mono text-xs text-muted-foreground mr-2">
                        #{idx + 1}
                      </span>
                      {qr.prompt}
                    </p>
                    <Badge variant="outline" className="text-[10px] shrink-0">
                      {qr.traitName}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="inline-flex items-center gap-1 text-foreground">
                      {qr.isCorrect === true && (
                        <CheckCircle2Icon className="h-3.5 w-3.5 text-emerald-500" />
                      )}
                      {qr.isCorrect === false && (
                        <XCircleIcon className="h-3.5 w-3.5 text-destructive" />
                      )}
                      Selected:{' '}
                      <strong className="font-semibold">
                        {qr.selectedOptionText}
                      </strong>
                    </span>
                    {qr.expectedOptionText && qr.isCorrect === false && (
                      <span className="text-muted-foreground">
                        Expected: <strong>{qr.expectedOptionText}</strong>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

import { useQuery } from '@tanstack/react-query'
import { BrainCircuitIcon, ShieldAlertIcon, ShieldCheckIcon } from 'lucide-react'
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
      </CardContent>
    </Card>
  )
}

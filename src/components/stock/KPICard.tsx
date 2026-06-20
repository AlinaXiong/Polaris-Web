import { Card, CardContent } from '@/components/ui/card'

type KPICardProps = {
  label: string
  value: string
}

export function KPICard({ label, value }: KPICardProps) {
  return (
    <Card className="border-primary/10">
      <CardContent className="p-4">
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="mt-2 font-mono text-xl font-semibold tabular-nums">{value}</div>
      </CardContent>
    </Card>
  )
}

import { useParams } from '@tanstack/react-router'
import {
  AlertTriangle,
  CheckCircle2,
  CircleHelp,
  Gauge,
  ShieldAlert,
  TrendingUp,
  XCircle,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { useCheckup } from '@/hooks/useCheckup'
import { useStock } from '@/hooks/useStock'
import type { CheckupItem, CheckupMetric, CheckupStatus } from '@/api/types'
import { cn } from '@/lib/cn'
import { formatMarket, formatNumber, formatPercent } from '@/lib/format'

const statusConfig: Record<
  CheckupStatus,
  {
    label: string
    tone: string
    badge: string
    icon: typeof CheckCircle2
  }
> = {
  green: {
    label: '健康',
    tone: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    icon: CheckCircle2,
  },
  yellow: {
    label: '关注',
    tone: 'border-amber-200 bg-amber-50 text-amber-700',
    badge: 'border-amber-200 bg-amber-50 text-amber-700',
    icon: AlertTriangle,
  },
  red: {
    label: '风险',
    tone: 'border-red-200 bg-red-50 text-red-700',
    badge: 'border-red-200 bg-red-50 text-red-700',
    icon: XCircle,
  },
  gray: {
    label: '缺数据',
    tone: 'border-slate-200 bg-slate-50 text-slate-600',
    badge: 'border-slate-200 bg-slate-50 text-slate-600',
    icon: CircleHelp,
  },
}

export function CheckupPage() {
  const { symbol } = useParams({ from: '/$symbol/checkup' })
  const stock = useStock(symbol)
  const checkup = useCheckup(symbol)

  if (stock.isPending || checkup.isPending || stock.isFetching || checkup.isFetching) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-[520px]" />
      </div>
    )
  }

  if (checkup.isError || !checkup.data) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-2">
            <h1 className="text-lg font-semibold">财报体检数据尚未同步</h1>
            <p className="text-sm text-muted-foreground">
              暂时无法生成 {symbol} 的财报体检。请点击左侧“立即同步”，完成后页面会自动刷新。
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const report = checkup.data
  const config = statusConfig[report.status]
  const StatusIcon = config.icon

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden border-primary/10">
        <CardContent className="bg-[linear-gradient(135deg,#ffffff_0%,#eff6ff_100%)] p-4">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold">{stock.data?.name ?? symbol} 财报体检</h1>
                <span className="font-mono text-sm text-muted-foreground">{symbol}</span>
                {stock.data?.industry && <Badge>{stock.data.industry}</Badge>}
                {stock.data?.market && <Badge>{formatMarket(stock.data.market)}</Badge>}
              </div>
              <div className="text-sm text-muted-foreground">
                最新报告期：
                <span className="font-medium text-foreground">{report.report_date}</span>
              </div>
            </div>
            <div className="w-full max-w-sm rounded-lg border border-border bg-white/80 p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <StatusIcon className="h-5 w-5" />
                  <span className="text-sm font-medium">综合体检分</span>
                </div>
                <Badge className={config.badge}>{config.label}</Badge>
              </div>
              <div className="mt-3 flex items-end gap-2">
                <span className="font-mono text-4xl font-semibold tabular-nums">
                  {report.score}
                </span>
                <span className="pb-1 text-sm text-muted-foreground">/ 100</span>
              </div>
              <Progress value={report.score} className="mt-3" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <SummaryCard
          title="健康项"
          icon={TrendingUp}
          items={report.strengths}
          empty="暂无明显健康项"
          tone="text-emerald-700"
        />
        <SummaryCard
          title="关注与风险"
          icon={ShieldAlert}
          items={report.warnings}
          empty="暂无主要风险提示"
          tone="text-amber-700"
        />
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gauge className="h-4 w-4 text-primary" />
              规则覆盖
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <StatusCount status="green" items={report.items} />
            <StatusCount status="yellow" items={report.items} />
            <StatusCount status="red" items={report.items} />
            <StatusCount status="gray" items={report.items} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {report.items.map((item) => (
          <CheckupItemCard key={item.id} item={item} />
        ))}
      </div>

      <p className="text-xs text-muted-foreground">{report.disclaimer}</p>
    </div>
  )
}

function SummaryCard({
  title,
  icon: Icon,
  items,
  empty,
  tone,
}: {
  title: string
  icon: typeof TrendingUp
  items: string[]
  empty: string
  tone: string
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className={cn('h-4 w-4', tone)} />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {items.length > 0 ? (
          <ul className="space-y-2 text-sm">
            {items.map((item) => (
              <li key={item} className="rounded-lg border border-border bg-white px-3 py-2">
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">{empty}</p>
        )}
      </CardContent>
    </Card>
  )
}

function StatusCount({ status, items }: { status: CheckupStatus; items: CheckupItem[] }) {
  const config = statusConfig[status]
  const count = items.filter((item) => item.status === status).length
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-white px-3 py-2">
      <span>{config.label}</span>
      <span className="font-mono tabular-nums">{count}</span>
    </div>
  )
}

function CheckupItemCard({ item }: { item: CheckupItem }) {
  const config = statusConfig[item.status]
  const Icon = config.icon
  return (
    <Card className={cn('border', config.tone)}>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Icon className="h-5 w-5 shrink-0" />
            {item.title}
          </CardTitle>
          <Badge className={config.badge}>{config.label}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="font-medium text-foreground">{item.summary}</p>
          <p className="mt-1 text-sm text-muted-foreground">{item.detail}</p>
        </div>

        {item.metrics.length > 0 && (
          <div className="grid gap-2 sm:grid-cols-2">
            {item.metrics.map((metric) => (
              <MetricPill key={`${item.id}-${metric.label}`} metric={metric} />
            ))}
          </div>
        )}

        {item.suggestion && (
          <div className="rounded-lg border border-border bg-white/80 p-3 text-sm text-muted-foreground">
            {item.suggestion}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function MetricPill({ metric }: { metric: CheckupMetric }) {
  return (
    <div className="rounded-lg border border-border bg-white px-3 py-2">
      <div className="text-xs text-muted-foreground">{metric.label}</div>
      <div className="mt-1 font-mono text-base font-semibold tabular-nums">
        {formatMetricValue(metric)}
      </div>
      {metric.change_pct !== null && (
        <div className="mt-1 text-xs text-muted-foreground">
          同比 {formatPercent(metric.change_pct)}
        </div>
      )}
    </div>
  )
}

function formatMetricValue(metric: CheckupMetric) {
  if (metric.value === null) return '—'
  if (metric.unit === '%') return `${formatNumber(metric.value)}%`
  if (metric.unit === '倍') return `${formatNumber(metric.value)} 倍`
  return `${formatNumber(metric.value)} ${metric.unit}`
}

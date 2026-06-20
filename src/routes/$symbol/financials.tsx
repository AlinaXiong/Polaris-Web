import { useState } from 'react'
import { useParams } from '@tanstack/react-router'
import { IndicatorChart } from '@/components/charts/IndicatorChart'
import { FinancialTable } from '@/components/stock/FinancialTable'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { TabsList } from '@/components/ui/tabs'
import { useFinancialStatement, useIndicatorSeriesList } from '@/hooks/useFinancials'
import { useDataStatus, useStock } from '@/hooks/useStock'
import type { IndicatorMetric } from '@/api/types'
import { formatMarket } from '@/lib/format'

type TabValue = 'balance' | 'income' | 'cash' | 'indicator'

const tabItems: Array<{ value: TabValue; label: string }> = [
  { value: 'balance', label: '资产负债表' },
  { value: 'income', label: '利润表' },
  { value: 'cash', label: '现金流量表' },
  { value: 'indicator', label: '财务指标' },
]

const metricLabels: Array<{ value: IndicatorMetric; label: string; color: string }> = [
  { value: 'roe', label: 'ROE', color: '#2563eb' },
  { value: 'roa', label: 'ROA', color: '#0f766e' },
  { value: 'gross_margin', label: '毛利率', color: '#f59e0b' },
  { value: 'net_margin', label: '净利率', color: '#7c3aed' },
  { value: 'debt_ratio', label: '资产负债率', color: '#dc2626' },
  { value: 'eps', label: 'EPS', color: '#0891b2' },
]

export function FinancialsPage() {
  const { symbol } = useParams({ from: '/$symbol/financials' })
  const [tab, setTab] = useState<TabValue>('balance')
  const [metrics, setMetrics] = useState<IndicatorMetric[]>(['roe'])
  const stock = useStock(symbol)
  const dataStatus = useDataStatus(symbol)
  const balance = useFinancialStatement(symbol, 'balance-sheet', 8, tab === 'balance')
  const income = useFinancialStatement(symbol, 'income-statement', 8, tab === 'income')
  const cash = useFinancialStatement(symbol, 'cash-flow', 8, tab === 'cash')
  const indicatorQueries = useIndicatorSeriesList(symbol, metrics, 5, tab === 'indicator')
  const toggleMetric = (metric: IndicatorMetric) => {
    setMetrics((value) => {
      if (value.includes(metric)) {
        return value.length === 1 ? value : value.filter((item) => item !== metric)
      }
      return [...value, metric]
    })
  }

  return (
    <div className="space-y-4">
      <FinancialHeader
        symbol={symbol}
        name={stock.data?.name}
        industry={stock.data?.industry}
        market={stock.data?.market}
        latestReportDate={dataStatus.data?.latest_report_date}
        loading={stock.isPending}
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold">{tabItems.find((item) => item.value === tab)?.label}</h1>
        <TabsList value={tab} onValueChange={setTab} items={tabItems} className="overflow-x-auto" />
      </div>

      {tab === 'balance' && <StatementBlock title="资产负债表" query={balance} filename={`${symbol}-balance.csv`} />}
      {tab === 'income' && <StatementBlock title="利润表" query={income} filename={`${symbol}-income.csv`} />}
      {tab === 'cash' && <StatementBlock title="现金流量表" query={cash} filename={`${symbol}-cashflow.csv`} />}
      {tab === 'indicator' && (
        <div className="space-y-4">
          <MetricPicker selected={metrics} onToggle={toggleMetric} />
          {indicatorQueries.some((query) => query.isPending || query.isFetching) ? (
            <div className="space-y-3">
              <div className="text-sm text-muted-foreground">正在加载财务指标...</div>
              <Skeleton className="h-80" />
            </div>
          ) : indicatorQueries.some((query) => query.isError || !query.data) ? (
            <SyncHint title="财务指标" />
          ) : (
            <IndicatorChart
              series={metrics.map((metric, index) => {
                const config = metricLabels.find((item) => item.value === metric)!
                return {
                  metric,
                  label: config.label,
                  color: config.color,
                  data: indicatorQueries[index].data!,
                }
              })}
            />
          )}
        </div>
      )}
    </div>
  )
}

function MetricPicker({
  selected,
  onToggle,
}: {
  selected: IndicatorMetric[]
  onToggle: (metric: IndicatorMetric) => void
}) {
  return (
    <Card>
      <CardContent className="flex flex-wrap items-center gap-2 p-3">
        <span className="mr-1 text-sm font-medium">选择指标</span>
        {metricLabels.map((item) => {
          const checked = selected.includes(item.value)
          const disabled = checked && selected.length === 1
          return (
            <label
              key={item.value}
              className={[
                'inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition',
                checked
                  ? 'border-primary/30 bg-primary/10 text-primary'
                  : 'border-border bg-white text-muted-foreground hover:border-primary/30 hover:bg-primary/5',
                disabled ? 'cursor-not-allowed opacity-80' : '',
              ].join(' ')}
            >
              <input
                type="checkbox"
                className="h-4 w-4 accent-primary"
                checked={checked}
                disabled={disabled}
                onChange={() => onToggle(item.value)}
              />
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              {item.label}
            </label>
          )
        })}
        <span className="text-xs text-muted-foreground">至少选择一个</span>
      </CardContent>
    </Card>
  )
}

function FinancialHeader({
  symbol,
  name,
  industry,
  market,
  latestReportDate,
  loading,
}: {
  symbol: string
  name: string | null | undefined
  industry: string | null | undefined
  market: string | null | undefined
  latestReportDate: string | null | undefined
  loading: boolean
}) {
  if (loading) return <Skeleton className="h-28" />

  return (
    <Card className="overflow-hidden border-primary/10">
      <CardContent className="bg-[linear-gradient(135deg,#ffffff_0%,#eff6ff_100%)] p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold">{name ?? symbol} 财务数据</h1>
              <span className="font-mono text-sm text-muted-foreground">{symbol}</span>
              {industry && <Badge>{industry}</Badge>}
              {market && <Badge>{formatMarket(market)}</Badge>}
            </div>
            <div className="mt-3 text-sm text-muted-foreground">
              最新报告期：
              <span className="font-medium text-foreground">{latestReportDate ?? '未同步'}</span>
            </div>
          </div>
          <div className="text-xs text-muted-foreground">
            当前页所有报表均属于 {name ?? symbol}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function StatementBlock({
  title,
  query,
  filename,
}: {
  title: string
  query: ReturnType<typeof useFinancialStatement>
  filename: string
}) {
  if (query.isPending || query.isFetching) {
    return (
      <div className="space-y-3">
        <div className="text-sm text-muted-foreground">正在加载{title}...</div>
        <Skeleton className="h-96" />
      </div>
    )
  }

  if (query.isError || !query.data) return <SyncHint title={title} />

  return <FinancialTable title={title} data={query.data} filename={filename} />
}

function SyncHint({ title }: { title: string }) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">财报数据尚未同步</h2>
          <p className="text-sm text-muted-foreground">
            暂时无法加载{title}。请点击左侧“立即同步”，完成后会自动刷新。
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

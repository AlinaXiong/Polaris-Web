import { Check, Plus } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useStock } from '@/hooks/useStock'
import { cn } from '@/lib/cn'
import { formatCompact, formatCurrency, formatMarket, formatPercent } from '@/lib/format'
import { useWatchlistStore } from '@/stores/watchlist'

export function WorkspaceHeader({ symbol }: { symbol: string }) {
  const stock = useStock(symbol)
  const toggleStock = useWatchlistStore((state) => state.toggleStock)
  const isWatched = useWatchlistStore((state) => state.isWatched)

  if (stock.isPending || stock.isFetching) {
    return <Skeleton className="mb-3 h-24 rounded-lg" />
  }

  if (stock.isError || !stock.data) {
    return (
      <section className="mb-3 rounded-lg border border-border bg-white px-5 py-4">
        <div className="text-lg font-semibold">{symbol}</div>
        <div className="mt-1 text-sm text-muted-foreground">股票基础信息暂不可用</div>
      </section>
    )
  }

  const change = stock.data.latest_change_pct ?? 0
  const watched = isWatched(stock.data.symbol)
  const positive = change >= 0

  return (
    <section className="mb-3 border-b border-border bg-white/70 px-1 pb-4">
      <div className="flex flex-col gap-4 rounded-xl border border-border/70 bg-white px-4 py-3 shadow-[0_14px_34px_rgba(15,23,42,0.05)] lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Link
              to="/"
              className="rounded-md px-1.5 py-0.5 transition hover:bg-primary/10 hover:text-primary"
            >
              首页
            </Link>
            <span>/</span>
            <span className="font-mono">{stock.data.symbol}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="truncate text-2xl font-semibold tracking-normal">
              {stock.data.name ?? stock.data.symbol}
            </h1>
            {stock.data.market && <Badge>{formatMarket(stock.data.market)}</Badge>}
            {stock.data.industry && <Badge>{stock.data.industry}</Badge>}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <MetricPill label="市值" value={formatCompact(stock.data.market_cap)} />
            <MetricPill label="PE-TTM" value={stock.data.pe_ttm?.toFixed(2) ?? '—'} />
            <MetricPill label="PB" value={stock.data.pb?.toFixed(2) ?? '—'} />
          </div>
        </div>

        <div className="flex items-end justify-between gap-5 lg:justify-end">
          <Button
            className="rounded-full border-primary/15 bg-blue-50 text-primary shadow-none hover:bg-blue-100"
            variant="outline"
            onClick={() => toggleStock(stock.data)}
          >
            {watched ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {watched ? '已收藏' : '添加到自选'}
          </Button>
          <div className="min-w-28 text-right">
            <div className="flex items-center justify-end gap-1.5 font-mono text-3xl font-semibold tabular-nums">
              {formatCurrency(stock.data.latest_price)}
            </div>
            <div
              className={cn(
                'mt-1 flex items-center justify-end gap-1 font-mono text-sm',
                positive ? 'text-red-500' : 'text-emerald-600',
              )}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {formatPercent(stock.data.latest_change_pct)}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function MetricPill({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-border bg-slate-50 px-2 py-1">
      <span>{label}</span>
      <span className="font-mono text-foreground">{value}</span>
    </span>
  )
}

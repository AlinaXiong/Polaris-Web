import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import type { StockDetail } from '@/api/types'
import { formatCompact, formatCurrency, formatMarket, formatPercent } from '@/lib/format'
import { cn } from '@/lib/cn'

export function PriceHeader({ stock }: { stock: StockDetail }) {
  const change = stock.latest_change_pct ?? 0
  return (
    <Card className="overflow-hidden border-primary/10">
      <CardContent className="flex flex-col gap-4 bg-[linear-gradient(135deg,#ffffff_0%,#eff6ff_100%)] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold">{stock.name ?? stock.symbol}</h1>
            <span className="font-mono text-sm text-muted-foreground">{stock.symbol}</span>
            {stock.industry && <Badge>{stock.industry}</Badge>}
            {stock.market && <Badge>{formatMarket(stock.market)}</Badge>}
          </div>
          <div className="mt-2 text-sm text-muted-foreground">市值 {formatCompact(stock.market_cap)}</div>
        </div>
        <div className="flex items-end gap-4">
          <div className="text-right">
            <div className="font-mono text-3xl font-semibold tabular-nums">
              {formatCurrency(stock.latest_price)}
            </div>
            <div className={cn('font-mono text-sm', change >= 0 ? 'text-red-500' : 'text-emerald-600')}>
              {formatPercent(stock.latest_change_pct)}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

import { ArrowDownCircle, ArrowUpCircle, BarChart3, CircleHelp, Newspaper } from 'lucide-react'
import type { MarketIndexCard, MarketNewsItem, MarketTopic } from '@/api/types'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { useMarketOverview } from '@/hooks/useMarket'
import { cn } from '@/lib/cn'
import { formatNumber, formatPercent } from '@/lib/format'

const marketTabs = ['中国', 'A股', '港股', '全球', '期货']

export function IndexRoute() {
  const market = useMarketOverview()

  if (market.isPending) {
    return <MarketHomeSkeleton />
  }

  const data = market.data
  const indices = data?.indices ?? []
  const topics = data?.topics ?? []
  const news = data?.news ?? []

  return (
    <div className="space-y-6 pb-10">
      <section className="rounded-xl border border-border/70 bg-white/85 p-4 shadow-[0_18px_42px_rgba(15,23,42,0.05)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>首页</span>
              <span>/</span>
              <span>市场</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-normal">中国市场概况</h1>
              <Badge className="border-blue-200 bg-blue-50 text-blue-700">实时快照</Badge>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              先看宽基指数、市场主题和新闻线索；搜索股票后进入个股投研工作台。
            </p>
          </div>
          <div className="text-xs text-muted-foreground">
            更新时间：{formatAsOf(data?.as_of)}
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {marketTabs.map((tab, index) => (
            <button
              key={tab}
              type="button"
              className={cn(
                'rounded-full px-4 py-1.5 text-sm transition',
                index === 0
                  ? 'border border-foreground/20 bg-white text-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-white hover:text-foreground',
              )}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {indices.map((index) => (
            <IndexCard key={index.symbol} index={index} />
          ))}
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="rounded-xl border border-border/70 bg-white/85 p-5 shadow-[0_18px_42px_rgba(15,23,42,0.05)]">
          <div className="flex items-center gap-2 text-lg font-semibold">
            <BarChart3 className="h-5 w-5 text-primary" />
            {data?.summary_title ?? '市场概况'}
          </div>
          <p className="mt-4 text-base leading-8 text-foreground">
            {data?.summary ??
              '市场概况暂时不可用。可以先通过顶部搜索进入个股页面，查看已同步的行情、财报、公告和体检结果。'}
          </p>
          <div className="mt-5 space-y-2">
            {topics.map((topic) => (
              <TopicRow key={topic.title} topic={topic} />
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border/70 bg-white/85 p-5 shadow-[0_18px_42px_rgba(15,23,42,0.05)]">
          <div className="flex items-center gap-2 text-lg font-semibold">
            <CircleHelp className="h-5 w-5 text-primary" />
            可以这样问小北
          </div>
          <div className="mt-4 space-y-2">
            {[
              '今天市场下跌主要看哪些板块？',
              '帮我从自选股里找财报质量更好的公司',
              '哪些指数和白酒、银行、半导体关系更强？',
            ].map((question) => (
              <div
                key={question}
                className="rounded-lg border border-border bg-slate-50 px-3 py-2 text-sm text-muted-foreground"
              >
                {question}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border/70 bg-white/85 p-5 shadow-[0_18px_42px_rgba(15,23,42,0.05)]">
        <div className="flex items-center gap-2 text-lg font-semibold">
          <Newspaper className="h-5 w-5 text-primary" />
          更多市场新闻
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {news.map((item) => (
            <NewsRow key={`${item.source}-${item.title}`} item={item} />
          ))}
        </div>
        <div className="mt-5 text-xs text-muted-foreground">
          {data?.disclaimer ?? '仅供参考，不构成投资建议。'}
        </div>
      </section>
    </div>
  )
}

function IndexCard({ index }: { index: MarketIndexCard }) {
  const positive = (index.change_pct ?? 0) >= 0

  return (
    <article className="min-h-36 rounded-xl border border-border/70 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md">
      <div className="truncate text-base font-semibold">{index.name}</div>
      <div className="mt-1 font-mono text-sm tabular-nums text-muted-foreground">
        {formatNumber(index.price, 2)}
      </div>
      <div className="mt-1 text-xs text-muted-foreground">
        {index.change === null ? '—' : formatNumber(index.change, 2)}
      </div>
      <div
        className={cn(
          'mt-2 flex items-center gap-1 font-mono text-lg font-semibold tabular-nums',
          positive ? 'text-red-500' : 'text-emerald-600',
        )}
      >
        {positive ? <ArrowUpCircle className="h-4 w-4" /> : <ArrowDownCircle className="h-4 w-4" />}
        {formatPercent(index.change_pct)}
      </div>
      <MiniSparkline values={index.sparkline} positive={positive} />
    </article>
  )
}

function MiniSparkline({ values, positive }: { values: number[]; positive: boolean }) {
  const width = 160
  const height = 42
  const points = values.length >= 2 ? values : [1, 1, 1, 1]
  const min = Math.min(...points)
  const max = Math.max(...points)
  const range = max - min || 1
  const path = points
    .map((value, index) => {
      const x = (index / (points.length - 1)) * width
      const y = height - ((value - min) / range) * (height - 8) - 4
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`
    })
    .join(' ')
  const fillPath = `${path} L ${width} ${height} L 0 ${height} Z`

  return (
    <svg className="mt-3 h-12 w-full overflow-visible" viewBox={`0 0 ${width} ${height}`}>
      <path
        d={fillPath}
        className={positive ? 'fill-red-500/10' : 'fill-emerald-500/10'}
      />
      <path
        d={path}
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        className={positive ? 'stroke-red-500' : 'stroke-emerald-600'}
      />
      <line
        x1="0"
        x2={width}
        y1={height - 10}
        y2={height - 10}
        className="stroke-slate-300"
        strokeDasharray="2 5"
      />
    </svg>
  )
}

function TopicRow({ topic }: { topic: MarketTopic }) {
  return (
    <details className="group rounded-lg border border-border bg-white px-3 py-3 open:bg-slate-50">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium">
        <span>{topic.title}</span>
        <span className="rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground group-open:rotate-180">
          ↓
        </span>
      </summary>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{topic.body}</p>
    </details>
  )
}

function NewsRow({ item }: { item: MarketNewsItem }) {
  const content = (
    <div className="rounded-lg border border-border bg-white px-3 py-3 transition hover:border-primary/25 hover:bg-blue-50/40">
      <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
        <span>{item.source}</span>
        {item.published_at && <span>· {item.published_at}</span>}
      </div>
      <div className="text-sm font-medium leading-6">{item.title}</div>
    </div>
  )

  if (!item.url) return content
  return (
    <a href={item.url} target="_blank" rel="noreferrer">
      {content}
    </a>
  )
}

function MarketHomeSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-28 rounded-xl" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-36 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-xl" />
    </div>
  )
}

function formatAsOf(value: string | undefined) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

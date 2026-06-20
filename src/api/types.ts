export type ApiMeta = {
  request_id: string
  took_ms: number
  source: string
}

export type ApiResponse<T> = {
  data: T
  meta: ApiMeta
}

export type ApiErrorPayload = {
  code: string
  message: string
  details?: Record<string, unknown> | null
}

export type StockSearchItem = {
  symbol: string
  name: string | null
  market: string | null
  industry: string | null
}

export type StockDetail = {
  symbol: string
  name: string | null
  industry: string | null
  market: string | null
  market_cap: number | null
  total_share: number | null
  list_date: string | null
  latest_price: number | null
  latest_change_pct: number | null
  pe_ttm: number | null
  pb: number | null
  dividend_yield: number | null
  roe_ttm: number | null
}

export type StockDataStatus = {
  has_quote: boolean
  latest_quote_date: string | null
  has_financials: boolean
  latest_report_date: string | null
  announcement_count: number
}

export type QuoteBar = {
  time: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export type QuoteResponse = {
  bars: QuoteBar[]
  ma5: Array<number | null>
  ma20: Array<number | null>
  ma60: Array<number | null>
}

export type AnnouncementItem = {
  ann_date: string
  title: string
  doc_type: string | null
  url: string | null
}

export type FinancialStatementItem = {
  name: string
  values: Array<number | null>
  unit: string
}

export type FinancialStatementResponse = {
  periods: string[]
  items: FinancialStatementItem[]
}

export type IndicatorMetric =
  | 'roe'
  | 'roa'
  | 'gross_margin'
  | 'net_margin'
  | 'debt_ratio'
  | 'revenue_yoy'
  | 'net_profit_yoy'
  | 'eps'

export type IndicatorSeriesResponse = {
  dates: string[]
  values: Array<number | null>
  industry_median: null
}

export type CheckupStatus = 'green' | 'yellow' | 'red' | 'gray'

export type CheckupMetric = {
  label: string
  value: number | null
  unit: string
  previous_value: number | null
  change_pct: number | null
}

export type CheckupItem = {
  id: string
  title: string
  status: CheckupStatus
  summary: string
  detail: string
  metrics: CheckupMetric[]
  suggestion: string | null
}

export type CheckupReport = {
  symbol: string
  report_date: string
  score: number
  status: CheckupStatus
  items: CheckupItem[]
  strengths: string[]
  warnings: string[]
  disclaimer: string
}

export type MarketIndexCard = {
  symbol: string
  name: string
  price: number | null
  change: number | null
  change_pct: number | null
  volume: number | null
  amount: number | null
  sparkline: number[]
}

export type MarketTopic = {
  title: string
  body: string
}

export type MarketNewsItem = {
  source: string
  title: string
  published_at: string | null
  url: string | null
}

export type MarketOverview = {
  region: string
  as_of: string
  indices: MarketIndexCard[]
  summary_title: string
  summary: string
  topics: MarketTopic[]
  news: MarketNewsItem[]
  disclaimer: string
}

export type SyncCreated = {
  task_id: string
}

export type SyncTask = {
  status: 'pending' | 'running' | 'done' | 'failed'
  progress: number
  message: string
  finished_at: string | null
}

export type DataNotSyncedEventDetail = {
  symbol: string
  hint: string
  message: string
}

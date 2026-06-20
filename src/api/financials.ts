import { api, unwrap } from './client'
import type { FinancialStatementResponse, IndicatorMetric, IndicatorSeriesResponse } from './types'

export type StatementKind = 'balance-sheet' | 'income-statement' | 'cash-flow'

export function getFinancialStatement(symbol: string, kind: StatementKind, periods = 8) {
  return unwrap<FinancialStatementResponse>(
    api.get(`/api/stocks/${symbol}/financials/${kind}`, { params: { periods } }),
  )
}

export function getIndicatorSeries(symbol: string, metric: IndicatorMetric, years = 5) {
  return unwrap<IndicatorSeriesResponse>(
    api.get(`/api/stocks/${symbol}/financials/indicators`, { params: { metric, years } }),
  )
}

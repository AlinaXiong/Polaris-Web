import { useQueries, useQuery } from '@tanstack/react-query'
import { getFinancialStatement, getIndicatorSeries, type StatementKind } from '@/api/financials'
import type { IndicatorMetric } from '@/api/types'

export function useFinancialStatement(symbol: string, kind: StatementKind, periods = 8, enabled = true) {
  return useQuery({
    queryKey: ['financial-statement', symbol, kind, periods],
    queryFn: () => getFinancialStatement(symbol, kind, periods),
    enabled: enabled && Boolean(symbol),
    placeholderData: undefined,
  })
}

export function useIndicatorSeries(symbol: string, metric: IndicatorMetric, years = 5, enabled = true) {
  return useQuery({
    queryKey: ['indicator-series', symbol, metric, years],
    queryFn: () => getIndicatorSeries(symbol, metric, years),
    enabled: enabled && Boolean(symbol),
    placeholderData: undefined,
  })
}

export function useIndicatorSeriesList(
  symbol: string,
  metrics: IndicatorMetric[],
  years = 5,
  enabled = true,
) {
  return useQueries({
    queries: metrics.map((metric) => ({
      queryKey: ['indicator-series', symbol, metric, years],
      queryFn: () => getIndicatorSeries(symbol, metric, years),
      enabled: enabled && Boolean(symbol),
      placeholderData: undefined,
    })),
  })
}

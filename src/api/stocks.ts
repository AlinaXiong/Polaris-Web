import { api, unwrap } from './client'
import type {
  AnnouncementItem,
  QuoteResponse,
  StockDataStatus,
  StockDetail,
  StockSearchItem,
} from './types'

export function searchStocks(q: string, limit = 20, offset = 0) {
  return unwrap<StockSearchItem[]>(
    api.get('/api/stocks/search', { params: { q, limit, offset } }),
  )
}

export function getStock(symbol: string) {
  return unwrap<StockDetail>(api.get(`/api/stocks/${symbol}`))
}

export function getDataStatus(symbol: string) {
  return unwrap<StockDataStatus>(
    api.get(`/api/stocks/${symbol}/data-status`, { params: { t: Date.now() } }),
  )
}

export function getQuote(symbol: string, period: string, withMa = true) {
  return unwrap<QuoteResponse>(
    api.get(`/api/stocks/${symbol}/quote`, { params: { period, with_ma: withMa } }),
  )
}

export function getAnnouncements(symbol: string, limit = 10, offset = 0) {
  return unwrap<AnnouncementItem[]>(
    api.get(`/api/stocks/${symbol}/announcements`, { params: { limit, offset } }),
  )
}

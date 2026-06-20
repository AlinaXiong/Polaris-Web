import { api, unwrap } from './client'
import type { MarketOverview } from './types'

export function getMarketOverview() {
  return unwrap<MarketOverview>(api.get('/api/market/overview'))
}

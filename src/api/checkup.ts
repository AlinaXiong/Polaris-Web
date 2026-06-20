import { api, unwrap } from './client'
import type { CheckupReport } from './types'

export function getCheckup(symbol: string) {
  return unwrap<CheckupReport>(api.get(`/api/stocks/${symbol}/checkup`))
}

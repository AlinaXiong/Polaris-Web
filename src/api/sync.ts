import { api, unwrap } from './client'
import type { SyncCreated, SyncTask } from './types'

export function startSync(symbol: string, full = false) {
  return unwrap<SyncCreated>(api.post(`/api/stocks/${symbol}/sync`, { full }))
}

export function getSyncTask(taskId: string) {
  return unwrap<SyncTask>(api.get(`/api/sync/tasks/${taskId}`))
}

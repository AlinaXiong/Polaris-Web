import axios, { AxiosError } from 'axios'
import { toast } from 'sonner'
import { useUiStore } from '@/stores/ui'
import type { ApiErrorPayload, ApiResponse, DataNotSyncedEventDetail } from './types'

const viteEnv = import.meta.env as ImportMetaEnv | undefined
const configuredBaseURL = viteEnv?.VITE_API_BASE_URL ?? 'http://localhost:8000'

export const api = axios.create({
  baseURL: normalizeLocalhostBaseURL(configuredBaseURL),
  timeout: 8_000,
})

function normalizeLocalhostBaseURL(baseURL: string) {
  if (typeof window === 'undefined' || window.location.hostname !== 'localhost') return baseURL

  try {
    const url = new URL(baseURL)
    if (url.hostname === 'localhost') {
      url.hostname = '127.0.0.1'
      return url.toString().replace(/\/$/, '')
    }
  } catch {
    return baseURL
  }

  return baseURL
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ error?: ApiErrorPayload }>) => {
    const payload = error.response?.data?.error
    if (payload?.code === 'DATA_NOT_SYNCED') {
      const details = payload.details ?? {}
      const detail = {
        symbol: String(details.symbol ?? ''),
        hint: String(details.hint ?? ''),
        message: payload.message,
      }
      useUiStore.getState().setDataNotSynced(detail)
      window.dispatchEvent(
        new CustomEvent<DataNotSyncedEventDetail>('polaris:data-not-synced', {
          detail,
        }),
      )
    } else if (payload?.message) {
      toast.error(payload.message)
    }
    return Promise.reject(error)
  },
)

export async function unwrap<T>(request: Promise<{ data: ApiResponse<T> }>) {
  const response = await request
  return response.data.data
}

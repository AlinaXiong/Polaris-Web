import { create } from 'zustand'
import type { DataNotSyncedEventDetail } from '@/api/types'

type UiState = {
  sidebarCollapsed: boolean
  mobileSidebarOpen: boolean
  assistantPanelOpen: boolean
  assistantPanelWidth: number
  theme: 'dark' | 'light'
  dataNotSynced: DataNotSyncedEventDetail | null
  setSidebarCollapsed: (value: boolean) => void
  setMobileSidebarOpen: (value: boolean) => void
  setAssistantPanelOpen: (value: boolean) => void
  setAssistantPanelWidth: (value: number) => void
  setDataNotSynced: (detail: DataNotSyncedEventDetail | null) => void
  toggleTheme: () => void
}

const ASSISTANT_OPEN_KEY = 'polaris.assistantPanelOpen'
const ASSISTANT_WIDTH_KEY = 'polaris.assistantPanelWidth'
const DEFAULT_ASSISTANT_WIDTH = 340
const MIN_ASSISTANT_WIDTH = 300
const MAX_ASSISTANT_WIDTH = 560

export const useUiStore = create<UiState>((set) => ({
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  assistantPanelOpen: readBoolean(ASSISTANT_OPEN_KEY, true),
  assistantPanelWidth: readNumber(ASSISTANT_WIDTH_KEY, DEFAULT_ASSISTANT_WIDTH),
  theme: 'light',
  dataNotSynced: null,
  setSidebarCollapsed: (value) => set({ sidebarCollapsed: value }),
  setMobileSidebarOpen: (value) => set({ mobileSidebarOpen: value }),
  setAssistantPanelOpen: (value) => {
    writeStorage(ASSISTANT_OPEN_KEY, String(value))
    set({ assistantPanelOpen: value })
  },
  setAssistantPanelWidth: (value) => {
    const width = clamp(value, MIN_ASSISTANT_WIDTH, MAX_ASSISTANT_WIDTH)
    writeStorage(ASSISTANT_WIDTH_KEY, String(width))
    set({ assistantPanelWidth: width })
  },
  setDataNotSynced: (detail) => set({ dataNotSynced: detail }),
  toggleTheme: () =>
    set((state) => ({
      theme: state.theme === 'dark' ? 'light' : 'dark',
    })),
}))

function readBoolean(key: string, fallback: boolean) {
  if (typeof window === 'undefined') return fallback
  const value = window.localStorage.getItem(key)
  if (value === null) return fallback
  return value === 'true'
}

function readNumber(key: string, fallback: number) {
  if (typeof window === 'undefined') return fallback
  const value = Number(window.localStorage.getItem(key))
  return Number.isFinite(value) ? clamp(value, MIN_ASSISTANT_WIDTH, MAX_ASSISTANT_WIDTH) : fallback
}

function writeStorage(key: string, value: string) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(key, value)
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, Math.round(value)))
}

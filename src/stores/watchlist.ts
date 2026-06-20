import { create } from 'zustand'
import type { StockDetail, StockSearchItem } from '@/api/types'

const WATCHLIST_KEY = 'polaris.watchlist'
const LAST_SYMBOL_KEY = 'polaris.lastSymbol'

export type WatchlistStock = {
  symbol: string
  name: string | null
  industry: string | null
  addedAt: string
}

type StockIdentity = Pick<StockDetail | StockSearchItem, 'symbol' | 'name' | 'industry'>

type WatchlistState = {
  watchlist: WatchlistStock[]
  lastSymbol: string | null
  rememberStock: (stock: StockIdentity) => void
  addStock: (stock: StockIdentity) => void
  removeStock: (symbol: string) => void
  toggleStock: (stock: StockIdentity) => void
  isWatched: (symbol: string) => boolean
}

export const useWatchlistStore = create<WatchlistState>((set, get) => ({
  watchlist: loadWatchlist(),
  lastSymbol: loadLastSymbol(),
  rememberStock: (stock) => {
    const symbol = normalizeSymbol(stock.symbol)
    writeStorage(LAST_SYMBOL_KEY, symbol)
    set({ lastSymbol: symbol })
  },
  addStock: (stock) => {
    const symbol = normalizeSymbol(stock.symbol)
    const existing = get().watchlist.filter((item) => item.symbol !== symbol)
    const next = [
      {
        symbol,
        name: compactStockName(stock.name),
        industry: stock.industry ?? null,
        addedAt: new Date().toISOString(),
      },
      ...existing,
    ]
    writeJsonStorage(WATCHLIST_KEY, next)
    writeStorage(LAST_SYMBOL_KEY, symbol)
    set({ watchlist: next, lastSymbol: symbol })
  },
  removeStock: (symbol) => {
    const normalizedSymbol = normalizeSymbol(symbol)
    const next = get().watchlist.filter((item) => item.symbol !== normalizedSymbol)
    writeJsonStorage(WATCHLIST_KEY, next)
    set({ watchlist: next })
  },
  toggleStock: (stock) => {
    if (get().isWatched(stock.symbol)) {
      get().removeStock(stock.symbol)
      return
    }
    get().addStock(stock)
  },
  isWatched: (symbol) => get().watchlist.some((item) => item.symbol === normalizeSymbol(symbol)),
}))

function normalizeSymbol(symbol: string) {
  return symbol.trim().padStart(6, '0')
}

export function compactStockName(name: string | null | undefined) {
  const compacted = name?.replace(/\s+/g, '').trim()
  return compacted || null
}

export function hasStockNamePadding(name: string | null | undefined) {
  return Boolean(name && /\s/.test(name))
}

function loadWatchlist(): WatchlistStock[] {
  if (typeof window === 'undefined') return []
  try {
    const value = window.localStorage.getItem(WATCHLIST_KEY)
    if (!value) return []
    const parsed = JSON.parse(value)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isWatchlistStock)
  } catch {
    return []
  }
}

function loadLastSymbol() {
  if (typeof window === 'undefined') return null
  const value = window.localStorage.getItem(LAST_SYMBOL_KEY)
  return value ? normalizeSymbol(value) : null
}

function writeStorage(key: string, value: string) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(key, value)
}

function writeJsonStorage(key: string, value: unknown) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(key, JSON.stringify(value))
}

function isWatchlistStock(value: unknown): value is WatchlistStock {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<WatchlistStock>
  return typeof candidate.symbol === 'string' && typeof candidate.addedAt === 'string'
}

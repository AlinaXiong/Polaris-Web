export function formatNumber(value: number | null | undefined, digits = 2) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  return new Intl.NumberFormat('zh-CN', {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value)
}

export function formatCompact(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  if (Math.abs(value) >= 100_000_000) return `${formatNumber(value / 100_000_000)} 亿`
  if (Math.abs(value) >= 10_000) return `${formatNumber(value / 10_000)} 万`
  return formatNumber(value)
}

export function formatPercent(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  return `${value > 0 ? '+' : ''}${formatNumber(value)}%`
}

export function formatCurrency(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  return `¥${formatNumber(value)}`
}

export function formatMarket(value: string | null | undefined) {
  if (!value) return '—'
  const labels: Record<string, string> = {
    SH: '上交所',
    SZ: '深交所',
    BJ: '北交所',
  }
  return labels[value] ?? value
}

export function toCsv(filename: string, rows: string[][]) {
  const csv = rows
    .map((row) =>
      row
        .map((cell) => {
          const escaped = String(cell ?? '').replaceAll('"', '""')
          return `"${escaped}"`
        })
        .join(','),
    )
    .join('\n')
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

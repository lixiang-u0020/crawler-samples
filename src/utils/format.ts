export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return '0'
  if (Math.abs(n) >= 10000) {
    return `${(n / 10000).toFixed(1).replace(/\.0$/, '')}w`
  }
  return n.toLocaleString('zh-CN')
}

export function formatExactNumber(n: number): string {
  if (!Number.isFinite(n)) return '0'
  return n.toLocaleString('zh-CN')
}

export function downloadTextFile(filename: string, content: string, mime = 'application/json;charset=utf-8') {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function recordsToCsv(records: Record<string, unknown>[], columns: string[]): string {
  const escapeCell = (val: unknown) => {
    if (val === null || val === undefined) return ''
    const str = Array.isArray(val) ? val.join(' | ') : typeof val === 'object' ? JSON.stringify(val) : String(val)
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }

  const header = columns.map(escapeCell).join(',')
  const body = records.map((row) => columns.map((col) => escapeCell(row[col])).join(','))
  return '\uFEFF' + [header, ...body].join('\r\n')
}

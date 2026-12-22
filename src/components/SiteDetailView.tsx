import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpDown,
  Check,
  Copy,
  Download,
  Search,
  X,
} from 'lucide-react'
import { PLATFORM_META, PLATFORM_ORDER, SITES } from '../data/registry'
import type { DatasetTable, FieldSchema, SiteShowcase } from '../types/sample'
import { downloadTextFile, formatExactNumber, recordsToCsv } from '../utils/format'
import { JsonHighlighter } from './JsonHighlighter'

interface SiteDetailViewProps {
  site: SiteShowcase
  initialDatasetId?: string
  onBackHome: () => void
  onSelectSite: (slug: string, datasetId?: string) => void
}

type SubTab = 'table' | 'json' | 'schema'

export function SiteDetailView({
  site,
  initialDatasetId,
  onBackHome,
  onSelectSite,
}: SiteDetailViewProps) {
  const [activeDatasetId, setActiveDatasetId] = useState<string>(
    initialDatasetId && site.datasets.some((d) => d.id === initialDatasetId)
      ? initialDatasetId
      : site.datasets[0]?.id ?? '',
  )
  const [subTab, setSubTab] = useState<SubTab>('table')
  const [rowQuery, setRowQuery] = useState('')
  const [sortCol, setSortCol] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [pageSize, setPageSize] = useState<number>(10)
  const [page, setPage] = useState<number>(1)
  const [jsonLimit, setJsonLimit] = useState<'5' | 'filtered' | 'all'>('5')
  const [copied, setCopied] = useState(false)
  const [inspectedRow, setInspectedRow] = useState<Record<string, unknown> | null>(null)

  useEffect(() => {
    const nextId =
      initialDatasetId && site.datasets.some((d) => d.id === initialDatasetId)
        ? initialDatasetId
        : site.datasets[0]?.id ?? ''
    setActiveDatasetId(nextId)
    setRowQuery('')
    setSortCol(null)
    setPage(1)
    setInspectedRow(null)
  }, [site.slug, initialDatasetId, site.datasets])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectedRow(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const dataset: DatasetTable = useMemo(() => {
    return site.datasets.find((d) => d.id === activeDatasetId) ?? site.datasets[0]
  }, [site.datasets, activeDatasetId])

  const schemaMap = useMemo(() => {
    const map = new Map<string, FieldSchema>()
    for (const f of dataset.schema) {
      map.set(f.name, f)
    }
    return map
  }, [dataset.schema])

  const filteredRecords = useMemo(() => {
    const q = rowQuery.trim().toLowerCase()
    const base = !q
      ? dataset.records
      : dataset.records.filter((row) =>
          Object.values(row).some((val) => {
            if (val === null || val === undefined) return false
            const s = Array.isArray(val) ? val.join(' ') : String(val)
            return s.toLowerCase().includes(q)
          }),
        )

    if (!sortCol) return base
    return [...base].sort((a, b) => {
      const av = a[sortCol]
      const bv = b[sortCol]
      if (av === bv) return 0
      if (av === null || av === undefined) return 1
      if (bv === null || bv === undefined) return -1
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av
      }
      const res = String(av).localeCompare(String(bv), 'zh-CN', { numeric: true })
      return sortDir === 'asc' ? res : -res
    })
  }, [dataset.records, rowQuery, sortCol, sortDir])

  const totalPages = pageSize === 0 ? 1 : Math.max(1, Math.ceil(filteredRecords.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const visibleRows = useMemo(() => {
    if (pageSize === 0) return filteredRecords
    const start = (safePage - 1) * pageSize
    return filteredRecords.slice(start, start + pageSize)
  }, [filteredRecords, pageSize, safePage])

  const jsonPreviewData = useMemo(() => {
    if (jsonLimit === '5') return filteredRecords.slice(0, 5)
    if (jsonLimit === 'filtered') return filteredRecords
    return dataset.records
  }, [jsonLimit, filteredRecords, dataset.records])

  const handleSort = (col: string) => {
    if (sortCol !== col) {
      setSortCol(col)
      setSortDir('desc')
    } else if (sortDir === 'desc') {
      setSortDir('asc')
    } else {
      setSortCol(null)
    }
    setPage(1)
  }

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(jsonPreviewData, null, 2))
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // Ignore clipboard permission failure
    }
  }

  const handleDownloadJson = () => {
    downloadTextFile(
      `${site.slug}_${dataset.id}_sample.json`,
      JSON.stringify(dataset.records, null, 2),
      'application/json;charset=utf-8',
    )
  }

  const handleDownloadCsv = () => {
    const cols = dataset.schema.map((f) => f.name)
    const csv = recordsToCsv(dataset.records, cols)
    downloadTextFile(`${site.slug}_${dataset.id}_sample.csv`, csv, 'text/csv;charset=utf-8')
  }

  const switchDataset = (dsId: string) => {
    setActiveDatasetId(dsId)
    setRowQuery('')
    setSortCol(null)
    setPage(1)
    setInspectedRow(null)
    onSelectSite(site.slug, dsId)
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pt-8 pb-20 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[196px_minmax(0,1fr)]">
        {/* Quiet Left Navigation Rail */}
        <aside className="hidden lg:block">
          <div className="sticky top-20">
            <button
              type="button"
              onClick={onBackHome}
              className="mb-6 inline-flex items-center gap-1.5 text-xs text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              返回目录
            </button>

            <div className="mb-2.5 font-mono text-[10px] tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
              站点导航
            </div>
            <nav className="space-y-5">
              {PLATFORM_ORDER.map((platform) => {
                const groupSites = SITES.filter((s) => s.platform === platform)
                if (groupSites.length === 0) return null
                return (
                  <div key={platform}>
                    <div className="mb-2 font-mono text-[10px] font-medium tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
                      {PLATFORM_META[platform].label} · {groupSites.length}
                    </div>
                    <div className="space-y-2.5">
                      {groupSites.map((s) => {
                        const isCurrentSite = s.slug === site.slug
                        return (
                          <div key={s.slug}>
                            <button
                              type="button"
                              onClick={() => onSelectSite(s.slug)}
                              className={`block w-full text-left text-xs transition ${
                                isCurrentSite
                                  ? 'font-semibold text-zinc-950 dark:text-zinc-100'
                                  : 'font-normal text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                              }`}
                            >
                              {s.name}
                            </button>
                            {isCurrentSite && (
                              <div className="mt-1.5 space-y-1 border-l border-stone-200 pl-3 dark:border-zinc-800">
                                {s.datasets.map((d) => {
                                  const isActiveDs = d.id === dataset.id
                                  return (
                                    <button
                                      key={d.id}
                                      type="button"
                                      onClick={() => onSelectSite(s.slug, d.id)}
                                      className={`relative block w-full truncate py-0.5 text-left text-[12px] transition ${
                                        isActiveDs
                                          ? 'font-medium text-zinc-950 before:absolute before:-left-[13px] before:top-1 before:bottom-1 before:w-[2px] before:bg-zinc-900 dark:text-zinc-100 dark:before:bg-zinc-100'
                                          : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-500 dark:hover:text-zinc-300'
                                      }`}
                                    >
                                      {d.name}
                                    </button>
                                  )
                                })}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="min-w-0">
          {/* Mobile Back & Switcher */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 lg:hidden">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              返回目录
            </button>
            <div className="flex flex-wrap gap-1.5">
              {SITES.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  onClick={() => onSelectSite(s.slug)}
                  className={`rounded-md px-2.5 py-1 text-xs transition ${
                    s.slug === site.slug
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'border border-stone-200 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          {/* Site Header — Clean, Borderless */}
          <header>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-zinc-400 dark:text-zinc-500">
              <span className="rounded border border-stone-200 bg-stone-100/80 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                {PLATFORM_META[site.platform].short}
              </span>
              <span>{site.category}</span>
              <span>/</span>
              <span>{site.domainLabel}</span>
              <span>/</span>
              <span>更新于 {site.updatedAt}</span>
            </div>

            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {site.name}
            </h1>

            <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {site.summary}
            </p>
          </header>

          {/* Dataset Tabs (Underline Style) */}
          <div className="mt-8 border-b border-stone-200 dark:border-zinc-800">
            <div className="-mb-px flex flex-wrap gap-6">
              {site.datasets.map((ds) => {
                const active = ds.id === dataset.id
                return (
                  <button
                    key={ds.id}
                    type="button"
                    onClick={() => switchDataset(ds.id)}
                    className={`flex items-baseline gap-2 border-b-2 pb-2.5 text-xs font-medium transition ${
                      active
                        ? 'border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100'
                        : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                    }`}
                  >
                    <span>{ds.name}</span>
                    <span className="font-mono text-[11px] text-zinc-400 tabular-nums dark:text-zinc-500">
                      {ds.sampleCount}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Dataset Subtitle & Meta */}
          <div className="mt-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
            <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              {dataset.description}
            </p>
            <span className="shrink-0 font-mono text-[11px] text-zinc-400 tabular-nums dark:text-zinc-500">
              样本 {dataset.sampleCount} · 源库 {formatExactNumber(dataset.sourceTotalCount)} · {dataset.schema.length} 字段
            </span>
          </div>

          {/* View Mode & Actions Toolbar */}
          <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="inline-flex w-fit items-center rounded-md border border-stone-200 bg-white p-0.5 dark:border-zinc-800 dark:bg-[#121215]">
              {(
                [
                  ['table', '表格'],
                  ['json', 'JSON'],
                  ['schema', '字段定义'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSubTab(id)}
                  className={`rounded px-3 py-1 text-xs font-medium transition ${
                    subTab === id
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {subTab === 'table' && (
                <div className="relative flex-1 sm:w-56">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={rowQuery}
                    onChange={(e) => {
                      setRowQuery(e.target.value)
                      setPage(1)
                    }}
                    placeholder="过滤当前样本..."
                    className="w-full rounded-md border border-stone-200 bg-white py-1.5 pr-3 pl-8 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-200 dark:placeholder:text-zinc-500 dark:focus:border-zinc-600"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-zinc-600 transition hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-zinc-100"
              >
                <Download className="h-3 w-3" />
                JSON
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-zinc-600 transition hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-zinc-100"
              >
                <Download className="h-3 w-3" />
                CSV
              </button>
            </div>
          </div>

          {/* TABLE VIEW */}
          {subTab === 'table' && (
            <div className="mt-4">
              <div className="overflow-hidden rounded-lg border border-stone-200 bg-white dark:border-zinc-800 dark:bg-[#121215]">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-stone-200 bg-stone-50/80 font-mono text-[11px] font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
                        <th className="w-10 px-3 py-2.5 text-center font-normal text-zinc-400">#</th>
                        {dataset.primaryColumns.map((col) => {
                          const f = schemaMap.get(col)
                          const isNum = f?.type === 'number'
                          return (
                            <th
                              key={col}
                              className={`whitespace-nowrap px-3.5 py-2.5 font-medium ${
                                isNum ? 'text-right' : 'text-left'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => handleSort(col)}
                                className="inline-flex items-center gap-1 transition hover:text-zinc-900 dark:hover:text-zinc-100"
                                title={f?.description || col}
                              >
                                <span>{col}</span>
                                {sortCol === col ? (
                                  sortDir === 'asc' ? (
                                    <ArrowUp className="h-3 w-3 text-zinc-900 dark:text-zinc-100" />
                                  ) : (
                                    <ArrowDown className="h-3 w-3 text-zinc-900 dark:text-zinc-100" />
                                  )
                                ) : (
                                  <ArrowUpDown className="h-3 w-3 opacity-30" />
                                )}
                              </button>
                            </th>
                          )
                        })}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 dark:divide-zinc-800/70">
                      {visibleRows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={dataset.primaryColumns.length + 1}
                            className="py-14 text-center text-zinc-400"
                          >
                            无匹配记录
                          </td>
                        </tr>
                      ) : (
                        visibleRows.map((row, idx) => {
                          const rowNum = pageSize === 0 ? idx + 1 : (safePage - 1) * pageSize + idx + 1
                          return (
                            <tr
                              key={rowNum}
                              onClick={() => setInspectedRow(row)}
                              className="cursor-pointer transition-colors hover:bg-stone-50 dark:hover:bg-zinc-800/45"
                            >
                              <td className="px-3 py-3 text-center font-mono text-[11px] text-zinc-400 tabular-nums dark:text-zinc-600">
                                {rowNum}
                              </td>
                              {dataset.primaryColumns.map((col) => {
                                const f = schemaMap.get(col)
                                return (
                                  <td
                                    key={col}
                                    className={`max-w-[260px] px-3.5 py-3 align-middle ${
                                      f?.type === 'number'
                                        ? 'text-right font-mono tabular-nums text-zinc-900 dark:text-zinc-100'
                                        : 'text-zinc-700 dark:text-zinc-300'
                                    }`}
                                  >
                                    <CellValue value={row[col]} field={f} colName={col} />
                                  </td>
                                )
                              })}
                            </tr>
                          )
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Footer Pagination */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="font-mono text-[11px] tabular-nums">
                  {filteredRecords.length} 条记录 · 点击任意行查看完整字段
                </span>

                <div className="flex items-center gap-2">
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value))
                      setPage(1)
                    }}
                    className="rounded-md border border-stone-200 bg-white px-2 py-1 font-mono text-[11px] text-zinc-700 focus:outline-none dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-300"
                  >
                    <option value={10}>10 / 页</option>
                    <option value={25}>25 / 页</option>
                    <option value={0}>全部</option>
                  </select>

                  {totalPages > 1 && (
                    <div className="flex items-center gap-1 font-mono text-[11px]">
                      <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="rounded-md border border-stone-200 bg-white px-2.5 py-1 disabled:opacity-35 dark:border-zinc-800 dark:bg-[#121215]"
                      >
                        上一页
                      </button>
                      <span className="px-2 tabular-nums">
                        {safePage} / {totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={safePage >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        className="rounded-md border border-stone-200 bg-white px-2.5 py-1 disabled:opacity-35 dark:border-zinc-800 dark:bg-[#121215]"
                      >
                        下一页
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* JSON VIEW */}
          {subTab === 'json' && (
            <div className="mt-4">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs">
                  {(
                    [
                      ['5', '前 5 条'],
                      ['filtered', `当前筛选 (${filteredRecords.length})`],
                      ['all', `全部 (${dataset.records.length})`],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setJsonLimit(val)}
                      className={`rounded-md px-2.5 py-1 text-xs transition ${
                        jsonLimit === val
                          ? 'bg-stone-200/90 font-medium text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                          : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-white px-2.5 py-1 text-xs text-zinc-700 transition hover:border-zinc-400 dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-300 dark:hover:border-zinc-600"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      已复制
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      复制
                    </>
                  )}
                </button>
              </div>
              <JsonHighlighter data={jsonPreviewData} />
            </div>
          )}

          {/* SCHEMA VIEW */}
          {subTab === 'schema' && (
            <div className="mt-4 overflow-hidden rounded-lg border border-stone-200 bg-white dark:border-zinc-800 dark:bg-[#121215]">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50/80 font-mono text-[11px] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
                      <th className="px-4 py-2.5 font-medium">字段名</th>
                      <th className="px-4 py-2.5 font-medium">类型</th>
                      <th className="px-4 py-2.5 font-medium">非空率</th>
                      <th className="px-4 py-2.5 font-medium">说明</th>
                      <th className="px-4 py-2.5 font-medium">示例</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-zinc-800/70">
                    {dataset.schema.map((field) => (
                      <tr key={field.name} className="hover:bg-stone-50/70 dark:hover:bg-zinc-800/35">
                        <td className="px-4 py-3 font-mono font-medium text-zinc-900 dark:text-zinc-100">
                          {field.name}
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                          {field.type}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-1 w-14 overflow-hidden rounded-full bg-stone-200 dark:bg-zinc-800">
                              <div
                                className="h-full rounded-full bg-zinc-700 dark:bg-zinc-300"
                                style={{ width: `${field.fillRate}%` }}
                              />
                            </div>
                            <span className="font-mono text-[11px] text-zinc-500 tabular-nums dark:text-zinc-400">
                              {field.fillRate}%
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                          {field.description}
                        </td>
                        <td className="max-w-[220px] truncate px-4 py-3 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                          {field.example}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Slide-Over Drawer for Single Record */}
      {inspectedRow && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]"
          onClick={() => setInspectedRow(null)}
        >
          <div
            className="flex h-full w-full max-w-lg flex-col border-l border-stone-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-[#111114]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 dark:border-zinc-800">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">记录详情</h3>
                <p className="mt-0.5 font-mono text-[11px] text-zinc-400">
                  {site.slug} / {dataset.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectedRow(null)}
                aria-label="关闭"
                className="rounded-md p-1.5 text-zinc-400 transition hover:bg-stone-100 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-2">
              <dl className="divide-y divide-stone-100 dark:divide-zinc-800/70">
                {dataset.schema.map((field) => {
                  const val = inspectedRow[field.name]
                  return (
                    <div key={field.name} className="py-3 text-xs">
                      <dt className="flex items-baseline justify-between gap-2">
                        <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">
                          {field.name}
                        </span>
                        <span className="text-[11px] text-zinc-400">{field.description}</span>
                      </dt>
                      <dd className="mt-1.5 break-all text-zinc-700 dark:text-zinc-300">
                        {Array.isArray(val) ? (
                          val.length > 0 ? (
                            <span className="font-mono text-[11px] text-zinc-600 dark:text-zinc-300">
                              {val.map((item) => `#${String(item)}`).join('  ')}
                            </span>
                          ) : (
                            <span className="text-zinc-400">—</span>
                          )
                        ) : typeof val === 'boolean' ? (
                          <span className="font-mono">{val ? 'true' : 'false'}</span>
                        ) : val === null || val === undefined || val === '' ? (
                          <span className="text-zinc-400">—</span>
                        ) : (
                          <span className="leading-relaxed whitespace-pre-wrap">{String(val)}</span>
                        )}
                      </dd>
                    </div>
                  )
                })}
              </dl>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

function CellValue({
  value,
  field,
  colName,
}: {
  value: unknown
  field?: FieldSchema
  colName: string
}) {
  if (value === null || value === undefined || value === '') {
    return <span className="text-zinc-400 dark:text-zinc-600">—</span>
  }

  if (typeof value === 'number') {
    return <span>{formatExactNumber(value)}</span>
  }

  if (typeof value === 'boolean') {
    return (
      <span className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
        {value ? 'true' : 'false'}
      </span>
    )
  }

  const str = String(value)

  // Semantic dot indicator only for flight status
  if (colName === 'status_text') {
    const dotMap: Record<string, string> = {
      起飞: 'bg-emerald-500',
      到达: 'bg-zinc-400',
      计划: 'bg-sky-500',
      延误: 'bg-rose-500',
      取消: 'bg-rose-500',
      备降: 'bg-amber-500',
    }
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-zinc-800 dark:text-zinc-200">
        <span className={`h-1.5 w-1.5 rounded-full ${dotMap[str] || 'bg-zinc-400'}`} />
        {str}
      </span>
    )
  }

  if (
    field?.type === 'datetime' ||
    colName.endsWith('_id') ||
    colName === 'route' ||
    colName === 'fnum' ||
    colName === 'codec' ||
    colName === 'best_resolution'
  ) {
    return <span className="whitespace-nowrap font-mono text-[11px]">{str}</span>
  }

  return (
    <span className="block truncate" title={str}>
      {str}
    </span>
  )
}

import { useMemo, useState } from 'react'
import { ArrowUpRight, LayoutGrid, List, Search } from 'lucide-react'
import {
  getAllCategories,
  getPlatformCounts,
  getPortfolioStats,
  PLATFORM_META,
  PLATFORM_ORDER,
  SITES,
} from '../data/registry'
import type { Platform, SiteShowcase } from '../types/sample'
import { formatExactNumber, formatNumber } from '../utils/format'

interface CatalogHomeProps {
  onSelectSite: (slug: string, datasetId?: string) => void
}

export function CatalogHome({ onSelectSite }: CatalogHomeProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | 'all'>('all')
  const [selectedCategory, setSelectedCategory] = useState<string>('全部')
  const [query, setQuery] = useState('')
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')

  const platformCounts = useMemo(() => getPlatformCounts(), [])
  const categories = useMemo(
    () => ['全部', ...getAllCategories(selectedPlatform)],
    [selectedPlatform],
  )
  const stats = useMemo(() => getPortfolioStats(), [])

  const handlePlatformChange = (p: Platform | 'all') => {
    setSelectedPlatform(p)
    setSelectedCategory('全部')
  }

  const filteredSites = useMemo(() => {
    const q = query.trim().toLowerCase()
    return SITES.filter((site) => {
      if (selectedPlatform !== 'all' && site.platform !== selectedPlatform) {
        return false
      }
      if (selectedCategory !== '全部' && site.category !== selectedCategory) {
        return false
      }
      if (!q) return true
      const haystack = [
        site.name,
        site.englishName,
        site.slug,
        site.platform,
        PLATFORM_META[site.platform].label,
        site.category,
        site.domainLabel,
        site.summary,
        ...site.tags,
        ...site.datasets.flatMap((d) => [d.name, d.subtitle, ...d.schema.map((f) => f.name)]),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [selectedPlatform, selectedCategory, query])

  return (
    <main className="mx-auto max-w-6xl px-4 pt-10 pb-20 sm:px-6 sm:pt-14">
      {/* Editorial Header */}
      <section className="max-w-2xl">
        <p className="font-mono text-xs tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
          Directory · 01 — {String(stats.siteCount).padStart(2, '0')}
        </p>
        <h1 className="mt-2.5 text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-100">
          站点样本目录
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          覆盖 Web、小程序、Android 与 iOS 四端的预处理结构化采集样本，点击站点或具体子表即可在线浏览表格、JSON 与字段定义。
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
          <span>
            <strong className="font-medium text-zinc-900 dark:text-zinc-200">{stats.siteCount}</strong> 个站点
          </span>
          <span className="text-zinc-300 dark:text-zinc-700">/</span>
          <span>
            <strong className="font-medium text-zinc-900 dark:text-zinc-200">{stats.datasetCount}</strong> 张子表
          </span>
          <span className="text-zinc-300 dark:text-zinc-700">/</span>
          <span>
            <strong className="font-medium text-zinc-900 dark:text-zinc-200">{stats.sampleRowCount}</strong> 条样本
          </span>
          <span className="text-zinc-300 dark:text-zinc-700">/</span>
          <span>
            源库 <strong className="font-medium text-zinc-900 dark:text-zinc-200">{formatExactNumber(stats.sourcePoolCount)}</strong> 条
          </span>
        </div>
      </section>

      {/* Platform Tabs + Search Bar */}
      <section className="mt-10 flex flex-col justify-between gap-4 border-b border-stone-200 pb-3 sm:flex-row sm:items-end dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-5">
          <button
            type="button"
            onClick={() => handlePlatformChange('all')}
            className={`-mb-3.5 flex items-baseline gap-1.5 border-b-2 pb-3 text-xs font-medium transition ${
              selectedPlatform === 'all'
                ? 'border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100'
                : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <span>全部端</span>
            <span className="font-mono text-[11px] text-zinc-400 tabular-nums dark:text-zinc-500">
              {platformCounts.all}
            </span>
          </button>

          {PLATFORM_ORDER.map((p) => {
            const active = selectedPlatform === p
            return (
              <button
                key={p}
                type="button"
                onClick={() => handlePlatformChange(p)}
                className={`-mb-3.5 flex items-baseline gap-1.5 border-b-2 pb-3 text-xs font-medium transition ${
                  active
                    ? 'border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100'
                    : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                <span>{PLATFORM_META[p].label}</span>
                <span className="font-mono text-[11px] text-zinc-400 tabular-nums dark:text-zinc-500">
                  {platformCounts[p]}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-60">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索站点、子表或字段..."
              className="w-full rounded-md border border-stone-200 bg-white py-1.5 pr-3 pl-8 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-200 dark:placeholder:text-zinc-500 dark:focus:border-zinc-600"
            />
          </div>

          <div className="flex items-center rounded-md border border-stone-200 bg-white p-0.5 dark:border-zinc-800 dark:bg-[#121215]">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              title="目录列表"
              className={`rounded px-2 py-1 transition ${
                viewMode === 'list'
                  ? 'bg-stone-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              title="卡片视图"
              className={`rounded px-2 py-1 transition ${
                viewMode === 'grid'
                  ? 'bg-stone-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Subtle Secondary Category Filter */}
      {categories.length > 2 && (
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => {
            const active = selectedCategory === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded px-2 py-0.5 text-[11px] transition ${
                  active
                    ? 'bg-stone-200/90 font-medium text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                    : 'text-zinc-500 hover:bg-stone-100 hover:text-zinc-800 dark:text-zinc-500 dark:hover:bg-zinc-900 dark:hover:text-zinc-300'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>
      )}

      {/* Directory Content */}
      <section className="mt-2">
        {filteredSites.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">没有匹配的站点或字段</p>
            <button
              type="button"
              onClick={() => {
                setSelectedPlatform('all')
                setSelectedCategory('全部')
                setQuery('')
              }}
              className="mt-3 text-xs font-medium text-zinc-900 underline underline-offset-4 dark:text-zinc-200"
            >
              重置筛选
            </button>
          </div>
        ) : viewMode === 'list' ? (
          <div className="divide-y divide-stone-200/90 dark:divide-zinc-800/80">
            {filteredSites.map((site, idx) => (
              <SiteDirectoryRow key={site.slug} site={site} index={idx + 1} onSelect={onSelectSite} />
            ))}
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredSites.map((site, idx) => (
              <SiteCard key={site.slug} site={site} index={idx + 1} onSelect={onSelectSite} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

function PlatformTag({ platform }: { platform: Platform }) {
  return (
    <span className="inline-flex rounded border border-stone-200 bg-stone-100/80 px-1.5 py-0.5 font-mono text-[10px] leading-none font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
      {PLATFORM_META[platform].short}
    </span>
  )
}

function SiteDirectoryRow({
  site,
  index,
  onSelect,
}: {
  site: SiteShowcase
  index: number
  onSelect: (slug: string, datasetId?: string) => void
}) {
  const totalSamples = site.datasets.reduce((acc, d) => acc + d.sampleCount, 0)
  const totalSource = site.datasets.reduce((acc, d) => acc + d.sourceTotalCount, 0)

  return (
    <article className="group py-6 transition-colors">
      <div className="grid gap-4 md:grid-cols-[44px_minmax(0,1fr)_180px] md:items-start">
        {/* Index Number */}
        <div className="pt-0.5 font-mono text-xs text-zinc-400 tabular-nums dark:text-zinc-500">
          {String(index).padStart(2, '0')}
        </div>

        {/* Main Info */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <button
              type="button"
              onClick={() => onSelect(site.slug)}
              className="text-left text-base font-semibold tracking-tight text-zinc-900 transition hover:underline hover:underline-offset-4 dark:text-zinc-100"
            >
              {site.name}
            </button>
            <PlatformTag platform={site.platform} />
            <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
              {site.domainLabel}
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">· {site.category}</span>
          </div>

          <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
            {site.summary}
          </p>

          {/* Direct Dataset Links */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            {site.datasets.map((ds) => (
              <button
                key={ds.id}
                type="button"
                onClick={() => onSelect(site.slug, ds.id)}
                className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-white px-2.5 py-1 text-xs text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-zinc-100"
              >
                <span>{ds.name}</span>
                <span className="font-mono text-[11px] text-zinc-400 tabular-nums dark:text-zinc-500">
                  {ds.sampleCount}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Right Meta & Action */}
        <div className="flex items-center justify-between gap-4 md:flex-col md:items-end md:text-right">
          <div className="font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
            <div>
              <span className="text-zinc-900 dark:text-zinc-200">{totalSamples}</span> 样本 / 源池{' '}
              {formatNumber(totalSource)}
            </div>
            <div className="mt-0.5 text-[11px] text-zinc-400 dark:text-zinc-500">
              {site.updatedAt}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelect(site.slug)}
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-900 transition hover:opacity-70 dark:text-zinc-100"
          >
            查看样本
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  )
}

function SiteCard({
  site,
  index,
  onSelect,
}: {
  site: SiteShowcase
  index: number
  onSelect: (slug: string, datasetId?: string) => void
}) {
  const totalSamples = site.datasets.reduce((acc, d) => acc + d.sampleCount, 0)
  const totalSource = site.datasets.reduce((acc, d) => acc + d.sourceTotalCount, 0)

  return (
    <article className="flex flex-col justify-between rounded-lg border border-stone-200 bg-white p-5 transition hover:border-zinc-400 dark:border-zinc-800 dark:bg-[#121215] dark:hover:border-zinc-600">
      <div>
        <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
          <span className="inline-flex items-center gap-1.5">
            {String(index).padStart(2, '0')} · {site.category}
          </span>
          <PlatformTag platform={site.platform} />
        </div>

        <button
          type="button"
          onClick={() => onSelect(site.slug)}
          className="mt-3 block text-left text-base font-semibold tracking-tight text-zinc-900 hover:underline hover:underline-offset-4 dark:text-zinc-100"
        >
          {site.name}
        </button>
        <div className="mt-0.5 font-mono text-xs text-zinc-400 dark:text-zinc-500">
          {site.domainLabel} · {site.updatedAt}
        </div>

        <p className="mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          {site.summary}
        </p>

        <div className="mt-4 space-y-1.5 border-t border-stone-100 pt-3 dark:border-zinc-800/80">
          {site.datasets.map((ds) => (
            <button
              key={ds.id}
              type="button"
              onClick={() => onSelect(site.slug, ds.id)}
              className="flex w-full items-center justify-between rounded px-1.5 py-1 text-left text-xs text-zinc-700 transition hover:bg-stone-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70"
            >
              <span className="truncate">{ds.name}</span>
              <span className="font-mono text-[11px] text-zinc-400 tabular-nums">{ds.sampleCount}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-3.5 dark:border-zinc-800/80">
        <span className="font-mono text-[11px] text-zinc-500 tabular-nums dark:text-zinc-400">
          {totalSamples} 样本 · 源池 {formatNumber(totalSource)}
        </span>
        <button
          type="button"
          onClick={() => onSelect(site.slug)}
          className="inline-flex items-center gap-1 text-xs font-medium text-zinc-900 transition hover:opacity-70 dark:text-zinc-100"
        >
          打开
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  )
}

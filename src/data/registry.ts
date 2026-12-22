import type { Platform, SiteShowcase } from '../types/sample'
import douyinData from './datasets/douyin.json'
import xiaohongshuData from './datasets/xiaohongshu.json'
import flightadsbData from './datasets/flightadsb.json'
import jdData from './datasets/jd.json'
import ouyeelData from './datasets/ouyeel.json'
import yingshangwangData from './datasets/yingshangwang.json'
import obeiData from './datasets/obei.json'
import piaoxingqiuData from './datasets/piaoxingqiu.json'
import qikanData from './datasets/qikan.json'
import meituanData from './datasets/meituan-miniapp.json'
import bosszhipinData from './datasets/bosszhipin.json'
import heyboxData from './datasets/heybox.json'
import airbnbData from './datasets/airbnb.json'
import deltaData from './datasets/delta.json'
import fangdiData from './datasets/fangdi.json'

export const PLATFORM_ORDER: Platform[] = ['web', 'miniapp', 'android', 'ios']

export const PLATFORM_META: Record<Platform, { label: string; short: string }> = {
  web: { label: 'Web', short: 'WEB' },
  miniapp: { label: '小程序', short: 'MP' },
  android: { label: 'Android', short: 'AND' },
  ios: { label: 'iOS', short: 'iOS' },
}

export const SITES: SiteShowcase[] = [
  douyinData as SiteShowcase,
  xiaohongshuData as SiteShowcase,
  flightadsbData as SiteShowcase,
  deltaData as SiteShowcase,
  airbnbData as SiteShowcase,
  fangdiData as SiteShowcase,
  jdData as SiteShowcase,
  ouyeelData as SiteShowcase,
  yingshangwangData as SiteShowcase,
  obeiData as SiteShowcase,
  piaoxingqiuData as SiteShowcase,
  qikanData as SiteShowcase,
  meituanData as SiteShowcase,
  bosszhipinData as SiteShowcase,
  heyboxData as SiteShowcase,
]

export function getSiteBySlug(slug: string): SiteShowcase | undefined {
  return SITES.find((s) => s.slug === slug)
}

export function getSitesByPlatform(platform?: Platform | 'all'): SiteShowcase[] {
  if (!platform || platform === 'all') return SITES
  return SITES.filter((s) => s.platform === platform)
}

export function getAllCategories(platform?: Platform | 'all'): string[] {
  return Array.from(new Set(getSitesByPlatform(platform).map((s) => s.category)))
}

export function getPlatformCounts(): Record<Platform | 'all', number> {
  const counts: Record<Platform | 'all', number> = {
    all: SITES.length,
    web: 0,
    miniapp: 0,
    android: 0,
    ios: 0,
  }
  for (const s of SITES) {
    counts[s.platform] += 1
  }
  return counts
}

export function getPortfolioStats() {
  let datasetCount = 0
  let sampleRowCount = 0
  let sourcePoolCount = 0
  let fieldCount = 0

  for (const site of SITES) {
    datasetCount += site.datasets.length
    for (const ds of site.datasets) {
      sampleRowCount += ds.sampleCount
      sourcePoolCount += ds.sourceTotalCount
      fieldCount += ds.schema.length
    }
  }

  return {
    siteCount: SITES.length,
    datasetCount,
    sampleRowCount,
    sourcePoolCount,
    fieldCount,
  }
}

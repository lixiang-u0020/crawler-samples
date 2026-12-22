export type Platform = 'web' | 'miniapp' | 'android' | 'ios'

export interface FieldSchema {
  name: string
  type: 'string' | 'number' | 'boolean' | 'datetime' | 'array' | 'object' | 'enum'
  description: string
  fillRate: number
  example: string
  primary?: boolean
}

export interface DatasetTable {
  id: string
  name: string
  subtitle: string
  description: string
  sourceTotalCount: number
  sampleCount: number
  capturedAt: string
  primaryColumns: string[]
  schema: FieldSchema[]
  records: Record<string, unknown>[]
}

export interface SiteShowcase {
  slug: string
  name: string
  englishName: string
  platform: Platform
  category: string
  domainLabel: string
  summary: string
  highlights: string[]
  tags: string[]
  updatedAt: string
  datasets: DatasetTable[]
}

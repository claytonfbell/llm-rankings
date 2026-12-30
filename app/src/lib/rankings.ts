import rankingsData from '../../../data/rankings.json'

export interface RankedModel {
  rank: number
  id: string
  name: string
  provider: string
  tokens: number
  inputPerM: number | null
  outputPerM: number | null
  blendedPerM: number | null
  strength: number | null
  strengthEffort: string | null
  inputModalities: string[]
  outputModalities: string[]
  contextLength: number
  zdr: boolean
}

export interface RankingsSnapshot {
  generatedAt: string
  source: Record<string, string>
  strengthVersion: string
  period: { type: string; date: string }
  blendRatio: { input: number; output: number }
  models: RankedModel[]
}

export const rankings = rankingsData as RankingsSnapshot

export type SortKey = 'cost' | 'strength'
export type SortDirection = 'asc' | 'desc'

export interface SortState {
  key: SortKey
  dir: SortDirection
}

export function displayName(name: string): string {
  return name.replace(/^[^:]+:\s*/, '').replace(/\s*\(TEE\)$/, '').trim()
}

export const defaultDirection: Record<SortKey, SortDirection> = {
  cost: 'asc',
  strength: 'desc',
}

export function sortModels(models: RankedModel[], { key, dir }: SortState): RankedModel[] {
  const valueOf = (m: RankedModel) => (key === 'cost' ? m.blendedPerM : m.strength)
  const factor = dir === 'asc' ? 1 : -1

  return [...models].sort((a, b) => {
    const va = valueOf(a)
    const vb = valueOf(b)
    if (va == null && vb == null) return a.rank - b.rank
    if (va == null) return 1
    if (vb == null) return -1
    return (va - vb) * factor || a.rank - b.rank
  })
}

export function bestValue(models: RankedModel[]): RankedModel | null {
  const scored = models.filter(
    (m): m is RankedModel & { strength: number; blendedPerM: number } =>
      m.strength != null && m.blendedPerM != null && m.blendedPerM > 0,
  )
  if (scored.length === 0) return null

  const strengths = scored.map((m) => m.strength).sort((a, b) => a - b)
  const mid = Math.floor(strengths.length / 2)
  const median = strengths.length % 2 ? strengths[mid] : (strengths[mid - 1] + strengths[mid]) / 2

  const candidates = scored.filter((m) => m.strength >= median)
  return candidates.reduce((best, m) =>
    m.strength / m.blendedPerM > best.strength / best.blendedPerM ? m : best,
  )
}

const priceFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
})

export function formatPrice(value: number | null): string {
  return value == null ? 'n/a' : priceFormat.format(value)
}

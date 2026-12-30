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
  inputModalities: string[]
  outputModalities: string[]
  contextLength: number
}

export interface RankingsSnapshot {
  generatedAt: string
  source: Record<string, string>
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

const priceFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
})

export function formatPrice(value: number | null): string {
  return value == null ? 'n/a' : priceFormat.format(value)
}

export function formatTokens(value: number): string {
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
}

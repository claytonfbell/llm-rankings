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

export interface ValueAward {
  modelId: string
  label: string
  tooltip: string
}

const valueTiers = [
  { minStrength: null, label: 'Best value overall' },
  { minStrength: 45, label: 'Best value ≥ 45' },
  { minStrength: 50, label: 'Best value ≥ 50' },
] as const

export function bestValues(models: RankedModel[]): ValueAward[] {
  const scored = models.filter(
    (m): m is RankedModel & { strength: number; blendedPerM: number } =>
      m.strength != null && m.blendedPerM != null && m.blendedPerM > 0,
  )
  if (scored.length === 0) return []

  const awards: ValueAward[] = []
  for (const tier of valueTiers) {
    const candidates =
      tier.minStrength == null
        ? scored
        : scored.filter((m) => m.strength >= tier.minStrength)
    if (candidates.length === 0) continue

    const best = candidates.reduce((currentBest, m) =>
      m.strength / m.blendedPerM > currentBest.strength / currentBest.blendedPerM ? m : currentBest,
    )
    const criterion =
      tier.minStrength == null
        ? 'across all scored models'
        : `among models with strength ≥ ${tier.minStrength}`

    awards.push({
      modelId: best.id,
      label: tier.label,
      tooltip: `Highest strength per dollar ${criterion}: ${best.strength} strength at ${formatPrice(best.blendedPerM)}/M (${(best.strength / best.blendedPerM).toFixed(1)} strength per $/M).`,
    })
  }
  return awards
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

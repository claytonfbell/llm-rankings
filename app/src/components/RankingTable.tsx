import {
  Box,
  Chip,
  Link,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Tooltip,
  Typography,
} from '@mui/material'
import {
  defaultDirection,
  displayName,
  formatPrice,
  type RankedModel,
  type SortKey,
  type SortState,
  type ValueAward,
} from '../lib/rankings'
import { ModalityIcons } from './ModalityIcons'
import { RetentionChip, TeeChip } from './RetentionChip'

interface RankingTableProps {
  models: RankedModel[]
  sort: SortState
  onSort: (key: SortKey) => void
  valueAwards?: ValueAward[]
}

const awardRowSx = {
  backgroundColor: 'rgba(129, 140, 248, 0.12)',
  boxShadow: 'inset 4px 0 0 #818cf8',
  '&:hover': { backgroundColor: 'rgba(129, 140, 248, 0.18)' },
}

export function RankingTable({ models, sort, onSort, valueAwards = [] }: RankingTableProps) {
  const awardsByModel = new Map<string, ValueAward[]>()
  for (const award of valueAwards) {
    const existing = awardsByModel.get(award.modelId)
    if (existing) {
      existing.push(award)
    } else {
      awardsByModel.set(award.modelId, [award])
    }
  }
  const sortHeader = (key: SortKey, label: string, align: 'left' | 'right' = 'right') => (
    <TableSortLabel
      active={sort.key === key}
      direction={sort.key === key ? sort.dir : defaultDirection[key]}
      onClick={() => onSort(key)}
    >
      {label}
    </TableSortLabel>
  )

  return (
    <>
      {models.length === 0 ? (
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">No models in the current snapshot.</Typography>
        </Box>
      ) : (
        <>
          <TableContainer sx={{ display: { xs: 'none', md: 'block' } }}>
            <Table size="medium">
              <TableHead>
                <TableRow>
                  <TableCell width={56}>#</TableCell>
                  <TableCell>Model</TableCell>
                  <TableCell>Modalities</TableCell>
                  <TableCell>Retention</TableCell>
                  <TableCell align="right">Input $/M</TableCell>
                  <TableCell align="right">Output $/M</TableCell>
                  <TableCell align="right" sortDirection={sort.key === 'cost' ? sort.dir : false}>
                    {sortHeader('cost', 'Blended $/M')}
                  </TableCell>
                  <TableCell align="right" sortDirection={sort.key === 'strength' ? sort.dir : false}>
                    {sortHeader('strength', 'Strength')}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {models.map((model, index) => {
                  const awards = awardsByModel.get(model.id) ?? []
                  const hasAward = awards.length > 0
                  return (
                    <TableRow key={model.id} sx={hasAward ? awardRowSx : undefined}>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
                          {index + 1}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack spacing={0.5} sx={{ alignItems: 'flex-start' }}>
                          <AwardChips awards={awards} />
                          <Typography variant="body1" sx={{ fontWeight: 600 }}>
                            {displayName(model.name)}
                          </Typography>
                        </Stack>
                        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                          <ModelIdLink id={model.id} /> · {formatContext(model.contextLength)} ctx
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                          <ModalityIcons modalities={model.inputModalities} />
                          <OutputModalityChip model={model} />
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <RetentionBadges model={model} />
                      </TableCell>
                      <TableCell align="right">{formatPrice(model.inputPerM)}</TableCell>
                      <TableCell align="right">{formatPrice(model.outputPerM)}</TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 700, color: priceColor(model.blendedPerM) }}
                        >
                          {formatPrice(model.blendedPerM)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <StrengthBadge strength={model.strength} />
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ display: { xs: 'block', md: 'none' } }}>
            {models.map((model, index) => {
              const awards = awardsByModel.get(model.id) ?? []
              const hasAward = awards.length > 0
              return (
                <Box
                  key={model.id}
                  sx={{
                    px: 2,
                    py: 2,
                    borderBottom: 1,
                    borderColor: 'divider',
                    '&:last-of-type': { borderBottom: 0 },
                    ...(hasAward ? awardRowSx : {}),
                  }}
                >
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ fontWeight: 700, minWidth: 20, pt: '2px' }}
                    >
                      {index + 1}
                    </Typography>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Stack spacing={0.5} sx={{ alignItems: 'flex-start' }}>
                        <AwardChips awards={awards} />
                        <Typography variant="body1" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
                          {displayName(model.name)}
                        </Typography>
                      </Stack>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: 'block', fontFamily: 'monospace', overflowWrap: 'anywhere' }}
                      >
                        <ModelIdLink id={model.id} /> · {formatContext(model.contextLength)} ctx
                      </Typography>
                      <Stack
                        direction="row"
                        spacing={1}
                        useFlexGap
                        sx={{ flexWrap: 'wrap', alignItems: 'center', mt: 1 }}
                      >
                        <ModalityIcons modalities={model.inputModalities} />
                        <OutputModalityChip model={model} />
                        <RetentionBadges model={model} />
                      </Stack>
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                          gap: 1,
                          mt: 1.5,
                        }}
                      >
                        <PriceCell label="Input $/M" value={formatPrice(model.inputPerM)} />
                        <PriceCell label="Output $/M" value={formatPrice(model.outputPerM)} />
                        <PriceCell
                          label="Blended $/M"
                          value={formatPrice(model.blendedPerM)}
                          highlight
                          color={priceColor(model.blendedPerM)}
                        />
                      </Box>
                    </Box>
                    <Box sx={{ flexShrink: 0 }}>
                      <StrengthBadge strength={model.strength} />
                    </Box>
                  </Stack>
                </Box>
              )
            })}
          </Box>
        </>
      )}
    </>
  )
}

function ModelIdLink({ id }: { id: string }) {
  return (
    <Link
      href={`https://openrouter.ai/${id}`}
      target="_blank"
      rel="noopener noreferrer"
      underline="hover"
      sx={{ color: 'inherit', '&:hover': { color: 'primary.main' } }}
    >
      {id}
    </Link>
  )
}

function AwardChips({ awards }: { awards: ValueAward[] }) {
  if (awards.length === 0) return null
  return (
    <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
      {awards.map((award, awardIndex) => (
        <Tooltip key={`${award.modelId}-${award.label}-${awardIndex}`} title={award.tooltip} arrow>
          <Chip size="small" color="primary" label={award.label} />
        </Tooltip>
      ))}
    </Stack>
  )
}

function OutputModalityChip({ model }: { model: RankedModel }) {
  if (!model.outputModalities.some((m) => m !== 'text')) return null
  return <Chip size="small" variant="outlined" label={`→ ${model.outputModalities.join(', ')}`} />
}

function RetentionBadges({ model }: { model: RankedModel }) {
  return (
    <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
      <RetentionChip zdr={model.zdr} />
      {model.id.endsWith(':tee') && <TeeChip />}
    </Stack>
  )
}

function StrengthBadge({ strength }: { strength: number | null }) {
  if (strength == null) {
    return (
      <Typography variant="body2" color="text.secondary">
        n/a
      </Typography>
    )
  }
  return (
    <Chip
      size="small"
      label={strength}
      variant="outlined"
      sx={{ fontWeight: 700, minWidth: 44, ...strengthChipSx(strength) }}
    />
  )
}

function strengthChipSx(strength: number) {
  const t = Math.min(1, Math.max(0, (strength - 20) / 40))
  const hue = Math.round(t * 130)
  return {
    color: `hsl(${hue}, 85%, 72%)`,
    borderColor: `hsla(${hue}, 70%, 55%, 0.75)`,
    backgroundColor: `hsla(${hue}, 70%, 45%, 0.18)`,
  }
}

function priceColor(price: number | null): string {
  if (price == null || price <= 0) return 'text.secondary'
  const min = Math.log10(0.05)
  const max = Math.log10(20)
  const t = Math.min(1, Math.max(0, (Math.log10(price) - min) / (max - min)))
  const hue = Math.round(140 * (1 - t))
  return `hsl(${hue}, 80%, 68%)`
}

function PriceCell({
  label,
  value,
  highlight = false,
  color,
}: {
  label: string
  value: string
  highlight?: boolean
  color?: string
}) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.2 }}>
        {label}
      </Typography>
      <Typography
        variant="body2"
        sx={{ fontWeight: highlight ? 700 : 500, color: color ?? (highlight ? 'primary.main' : 'text.primary') }}
      >
        {value}
      </Typography>
    </Box>
  )
}

function formatContext(tokens: number): string {
  if (tokens >= 1_000_000) return `${Math.round(tokens / 100_000) / 10}M`
  return `${Math.round(tokens / 1000)}K`
}

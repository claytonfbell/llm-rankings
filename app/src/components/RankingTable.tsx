import {
  Box,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography,
} from '@mui/material'
import {
  defaultDirection,
  formatPrice,
  formatTokens,
  type RankedModel,
  type SortKey,
  type SortState,
} from '../lib/rankings'
import { ModalityIcons } from './ModalityIcons'
import { RetentionChip } from './RetentionChip'

interface RankingTableProps {
  models: RankedModel[]
  sort: SortState
  onSort: (key: SortKey) => void
}

export function RankingTable({ models, sort, onSort }: RankingTableProps) {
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
    <TableContainer>
      <Table size="medium">
        <TableHead>
          <TableRow>
            <TableCell width={56}>#</TableCell>
            <TableCell width={80}>Leaderboard</TableCell>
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
          {models.map((model, index) => (
            <TableRow key={model.id}>
              <TableCell>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
                  {index + 1}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2" color="text.secondary">
                  #{model.rank}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  {model.name}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                  {model.id} · {formatTokens(model.tokens)} tokens/wk · {formatContext(model.contextLength)} ctx
                </Typography>
              </TableCell>
              <TableCell>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                  <ModalityIcons modalities={model.inputModalities} />
                  {model.outputModalities.some((m) => m !== 'text') && (
                    <Chip size="small" variant="outlined" label={`→ ${model.outputModalities.join(', ')}`} />
                  )}
                </Stack>
              </TableCell>
              <TableCell>
                <RetentionChip zdr={model.zdr} />
              </TableCell>
              <TableCell align="right">{formatPrice(model.inputPerM)}</TableCell>
              <TableCell align="right">{formatPrice(model.outputPerM)}</TableCell>
              <TableCell align="right">
                <Typography variant="body2" color="primary.main" sx={{ fontWeight: 700 }}>
                  {formatPrice(model.blendedPerM)}
                </Typography>
              </TableCell>
              <TableCell align="right">
                {model.strength == null ? (
                  <Typography variant="body2" color="text.secondary">
                    n/a
                  </Typography>
                ) : (
                  <Chip
                    size="small"
                    label={model.strength}
                    color={model.strength >= 50 ? 'secondary' : 'default'}
                    variant={model.strength >= 50 ? 'filled' : 'outlined'}
                    sx={{ fontWeight: 700, minWidth: 44 }}
                  />
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {models.length === 0 && (
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">No models in the current snapshot.</Typography>
        </Box>
      )}
    </TableContainer>
  )
}

function formatContext(tokens: number): string {
  if (tokens >= 1_000_000) return `${Math.round(tokens / 100_000) / 10}M`
  return `${Math.round(tokens / 1000)}K`
}

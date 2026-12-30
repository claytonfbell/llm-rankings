import { Card, Chip, Stack, Typography } from '@mui/material'
import { formatPrice, type RankedModel } from '../lib/rankings'
import { RetentionChip } from './RetentionChip'

export function BestValueCard({ model }: { model: RankedModel }) {
  return (
    <Card
      elevation={0}
      sx={{
        p: 3,
        mb: 3,
        border: 1,
        borderColor: 'primary.main',
        background: 'linear-gradient(135deg, #eef2ff 0%, #f0fdfa 100%)',
      }}
    >
      <Stack spacing={1}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Chip size="small" color="primary" label="Best value" />
          <Typography variant="caption" color="text.secondary">
            Highest strength per dollar among models at or above median strength
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Typography variant="h2" sx={{ fontSize: '1.5rem' }}>
            {model.name}
          </Typography>
          <RetentionChip zdr={model.zdr} />
        </Stack>
        <Typography variant="body2" color="text.secondary">
          Strength <strong>{model.strength}</strong> · Blended {formatPrice(model.blendedPerM)} per million tokens
          (input {formatPrice(model.inputPerM)}, output {formatPrice(model.outputPerM)})
        </Typography>
      </Stack>
    </Card>
  )
}

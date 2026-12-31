import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Box, Button, Card, Chip, Container, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'
import GitHubIcon from '@mui/icons-material/GitHub'
import { RankingTable } from '../components/RankingTable'
import {
  bestValues,
  defaultDirection,
  rankings,
  sortModels,
  type SortKey,
  type SortState,
} from '../lib/rankings'

export const Route = createFileRoute('/')({
  component: RankingsPage,
})

type ViewKey = SortKey | 'bestValue'

function RankingsPage() {
  const [sort, setSort] = useState<SortState>({ key: 'cost', dir: defaultDirection.cost })
  const [bestValueOnly, setBestValueOnly] = useState(false)

  const valueAwards = useMemo(() => bestValues(rankings.models), [])
  const valueAwardIds = useMemo(() => new Set(valueAwards.map((award) => award.modelId)), [valueAwards])

  const sorted = useMemo(() => {
    const models = sortModels(rankings.models, sort)
    return bestValueOnly ? models.filter((model) => valueAwardIds.has(model.id)) : models
  }, [sort, bestValueOnly, valueAwardIds])

  const handleSort = (key: SortKey) => {
    setSort((current) =>
      current.key === key
        ? { key, dir: current.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: defaultDirection[key] },
    )
  }

  const handleViewChange = (value: ViewKey | null) => {
    if (!value) return
    if (value === 'bestValue') {
      setBestValueOnly(true)
      setSort({ key: 'strength', dir: 'desc' })
      return
    }
    if (bestValueOnly) {
      setBestValueOnly(false)
      setSort({ key: value, dir: defaultDirection[value] })
      return
    }
    handleSort(value)
  }

  const handleTableSort = (key: SortKey) => {
    if (bestValueOnly) {
      setBestValueOnly(false)
      setSort({ key, dir: defaultDirection[key] })
      return
    }
    handleSort(key)
  }

  const { blendRatio, period, generatedAt } = rankings

  return (
    <Box sx={{ minHeight: '100vh', py: 6 }}>
      <Container maxWidth="lg">
        <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
          <Stack spacing={1}>
            <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700 }}>
              OpenRouter LLM Leaderboard
            </Typography>
            <Typography variant="h1" sx={{ fontSize: { xs: '2rem', md: '2.5rem' } }}>
              Top {rankings.models.length} models, ranked by cost
            </Typography>
            <Typography color="text.secondary">
              Week of {period.date} · Blended cost assumes {blendRatio.input}:{blendRatio.output} input to output tokens.
              Snapshot generated{' '}
              {new Date(generatedAt).toLocaleString('en-US', { timeZone: 'UTC', dateStyle: 'medium', timeStyle: 'short' })}{' '}
              UTC.
            </Typography>
          </Stack>
          <Button
            variant="outlined"
            color="inherit"
            href="https://github.com/claytonfbell/llm-model-rankings"
            target="_blank"
            rel="noopener noreferrer"
            startIcon={<GitHubIcon />}
            sx={{ flexShrink: 0, borderColor: 'divider', color: 'text.primary' }}
          >
            GitHub
          </Button>
        </Stack>

        <Card elevation={0} sx={{ border: 1, borderColor: 'divider', overflow: 'hidden' }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{
              px: 3,
              py: 2,
              borderBottom: 1,
              borderColor: 'divider',
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
            }}
          >
            <ToggleButtonGroup
              size="small"
              exclusive
              value={bestValueOnly ? 'bestValue' : sort.key}
              onChange={(_, value: ViewKey | null) => handleViewChange(value)}
            >
              <ToggleButton value="cost">
                Cost {!bestValueOnly && sort.key === 'cost' && (sort.dir === 'asc' ? '↑' : '↓')}
              </ToggleButton>
              <ToggleButton value="strength">
                Strength {!bestValueOnly && sort.key === 'strength' && (sort.dir === 'asc' ? '↑' : '↓')}
              </ToggleButton>
              <ToggleButton value="bestValue">Best Value</ToggleButton>
            </ToggleButtonGroup>
            <Chip size="small" variant="outlined" label="Prices are USD per million tokens" />
          </Stack>

          <RankingTable models={sorted} sort={sort} onSort={handleTableSort} valueAwards={valueAwards} />
        </Card>

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
          Strength is the Artificial Analysis
          Intelligence Index v{rankings.strengthVersion}, run at each model's reasoning setting (Max, Xhigh, or
          Non-reasoning); n/a means no score is available. ZDR means at least one endpoint offers zero data
          retention. Sources: OpenRouter, Artificial Analysis.
        </Typography>
      </Container>
    </Box>
  )
}

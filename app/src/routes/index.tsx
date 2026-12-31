import { useEffect, useMemo } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Box, Button, Card, Chip, Container, Stack, Tab, Tabs, Typography } from '@mui/material'
import GitHubIcon from '@mui/icons-material/GitHub'
import { RankingTable } from '../components/RankingTable'
import { bestValues, defaultDirection, rankings, sortModels, type SortKey, type SortState } from '../lib/rankings'

type ViewKey = SortKey | 'bestValue'

interface RankingsSearch {
  view?: ViewKey
  dir?: 'asc' | 'desc'
}

function validateSearch(search: Record<string, unknown>): RankingsSearch {
  const view =
    search.view === 'cost' || search.view === 'strength' || search.view === 'bestValue' ? search.view : undefined
  const dir = search.dir === 'asc' || search.dir === 'desc' ? search.dir : undefined
  return { ...(view ? { view } : {}), ...(dir ? { dir } : {}) }
}

function headingFor(view: ViewKey, dir: 'asc' | 'desc'): string {
  if (view === 'bestValue') return 'Best Value Options'
  if (view === 'cost') return dir === 'asc' ? 'Lowest Cost Models' : 'Highest Cost Models'
  return dir === 'desc' ? 'Strongest Models' : 'Weakest Models'
}

export const Route = createFileRoute('/')({
  validateSearch,
  component: RankingsPage,
})

function RankingsPage() {
  const search = Route.useSearch()
  const view: ViewKey = search.view ?? 'cost'
  const dir: 'asc' | 'desc' = search.dir ?? (view === 'cost' ? 'asc' : 'desc')
  const navigate = useNavigate({ from: '/' })

  const bestValueOnly = view === 'bestValue'
  const sort: SortState = bestValueOnly ? { key: 'strength', dir: 'desc' } : { key: view, dir }

  const valueAwards = useMemo(() => bestValues(rankings.models), [])
  const valueAwardIds = useMemo(() => new Set(valueAwards.map((award) => award.modelId)), [valueAwards])

  const sorted = useMemo(() => {
    const models = sortModels(rankings.models, sort)
    return bestValueOnly ? models.filter((model) => valueAwardIds.has(model.id)) : models
  }, [sort, bestValueOnly, valueAwardIds])

  const heading = headingFor(view, dir)

  useEffect(() => {
    document.title = `${heading} · LLM Rankings`
  }, [heading])

  const setSearch = (nextView: ViewKey, nextDir: 'asc' | 'desc') => {
    navigate({ search: { view: nextView, dir: nextDir }, replace: true })
  }

  const handleTabChange = (value: ViewKey) => {
    if (value === 'bestValue') {
      setSearch('bestValue', 'desc')
      return
    }
    setSearch(value, defaultDirection[value])
  }

  const handleTabClick = (value: ViewKey) => {
    if (value === view && value !== 'bestValue') {
      setSearch(value, dir === 'asc' ? 'desc' : 'asc')
    }
  }

  const handleTableSort = (key: SortKey) => {
    if (view === key) {
      setSearch(key, dir === 'asc' ? 'desc' : 'asc')
      return
    }
    setSearch(key, defaultDirection[key])
  }

  const { blendRatio, period, generatedAt } = rankings

  return (
    <Box sx={{ minHeight: '100vh', py: { xs: 3, md: 6 } }}>
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ justifyContent: 'space-between', alignItems: 'flex-start', mb: { xs: 3, md: 4 } }}
        >
          <Stack spacing={1}>
            <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700 }}>
              OpenRouter LLM Leaderboard
            </Typography>
            <Typography variant="h1" sx={{ fontSize: { xs: '2rem', md: '2.5rem' } }}>
              {heading}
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
            href="https://github.com/claytonfbell/llm-rankings"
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
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            sx={{
              px: { xs: 2, md: 3 },
              pt: 1,
              pb: { xs: 1, md: 0 },
              borderBottom: 1,
              borderColor: 'divider',
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', md: 'center' },
            }}
          >
            <Tabs
              value={view}
              onChange={(_, value: ViewKey) => handleTabChange(value)}
              aria-label="Ranking view"
              sx={{
                minHeight: 56,
                '& .MuiTab-root': {
                  minHeight: 56,
                  px: { xs: 2, md: 3 },
                  fontSize: { xs: '0.9rem', md: '1rem' },
                  fontWeight: 700,
                  textTransform: 'none',
                },
              }}
            >
              <Tab value="cost" label={`Cost${view === 'cost' ? (dir === 'asc' ? ' ↑' : ' ↓') : ''}`} onClick={() => handleTabClick('cost')} />
              <Tab
                value="strength"
                label={`Strength${view === 'strength' ? (dir === 'desc' ? ' ↓' : ' ↑') : ''}`}
                onClick={() => handleTabClick('strength')}
              />
              <Tab value="bestValue" label="Best Value" onClick={() => handleTabClick('bestValue')} />
            </Tabs>
            <Chip size="small" variant="outlined" label="Prices are USD per million tokens" sx={{ mb: { xs: 1, md: 0 } }} />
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

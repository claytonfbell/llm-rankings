# LLM Model Rankings

Source: https://github.com/claytonfbell/llm-model-rankings · Live: https://llmrankings.claybell.net

A TanStack Start SPA that shows the top 20 models on the OpenRouter LLM leaderboard (weekly text rankings), listed by cost, with input, output, and blended prices, modality icons, and model strength. You can sort by cost or strength.

## Layout

```
.opencode/command/update-rankings.md   /update-rankings command (refreshes the data)
data/rankings.json                     persisted snapshot the app reads
app/                                   TanStack Start app (SPA mode, MUI)
  src/theme.ts                         custom MUI theme
  src/routes/index.tsx                 ranking page
  src/components/RankingTable.tsx      sortable table
  src/components/ModalityIcons.tsx     input modality icons
  src/lib/rankings.ts                  data types, sorting, formatting
```

## Refreshing the data

In OpenCode, from this project, run:

```
/update-rankings
```

That fetches the latest data from OpenRouter and rewrites `data/rankings.json`.

## Running the app

```
cd app
npm install
npm run dev        # development server at http://localhost:3000
npm run build      # production build (SPA shell in .output/public)
npm run start      # serve the production build
```

## Metrics

- **Input and output $/M:** OpenRouter list prices in USD per million tokens.
- **Blended $/M:** `(3 × input + output) / 4`, which assumes a 3:1 input-to-output token mix.
- **Strength:** Artificial Analysis Intelligence Index, from OpenRouter. `n/a` means no score is available.
- **Leaderboard #:** the model's rank on OpenRouter's weekly text leaderboard.

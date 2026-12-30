---
description: Refresh the OpenRouter LLM leaderboard top 20 snapshot (data/rankings.json)
---

Refresh the LLM model rankings snapshot used by the app in this project.

Use the OpenRouter MCP tools for all data. Do not use web search or guess any values.

## 1. Fetch the weekly text leaderboard

Call `GET /datasets/rankings-daily` with `period=week` and `modality=text`. Each row has `date`, `model_permaslug`, and `total_tokens`.

- Keep only rows for the latest `date` in the response.
- Drop `model_permaslug` equal to `other`.
- Drop any slug containing `:free`.

## 2. Fetch model metadata

Call `GET /models` with no `limit` so all models come back in one call. For each leaderboard row, match `model_permaslug` to a model's `canonical_slug`. Skip rows that have no match.

Take the first 20 matches in leaderboard order. That order is `rank` (1 to 20).

## 3. Compute each entry

For each model:

- `id`: model `id`
- `name`: model `name`
- `provider`: the part of `id` before the first `/`
- `tokens`: the row's `total_tokens`, as a number
- `inputPerM`: `pricing.prompt` × 1,000,000, rounded to 6 decimals (null if missing)
- `outputPerM`: `pricing.completion` × 1,000,000, rounded to 6 decimals (null if missing)
- `blendedPerM`: `(3 × inputPerM + outputPerM) / 4`, rounded to 6 decimals (null if either price is null)
- `strength`: `benchmarks.artificial_analysis.intelligence_index` (null if missing)
- `strengthEffort`: from `GET /benchmarks?source=artificial-analysis&task_type=intelligence&max_results=200`. Find the row whose `model_permaslug` equals the model's `canonical_slug`. Take the first item in the parentheses of its `display_name` (for example `"Claude Opus 5.6 (Max, Default Fallback)"` gives `Max`, and `"DeepSeek V4.1 Flash 1214 (Non-reasoning)"` gives `Non-reasoning`). Use null if there is no row or no parentheses.
- `inputModalities`: `architecture.input_modalities`
- `outputModalities`: `architecture.output_modalities`
- `contextLength`: `context_length`
- `zdr`: `true` if the model's `canonical_slug` or `id` appears in `GET /models?zdr=true` (a model with at least one zero-data-retention endpoint), otherwise `false`. Fetch that list once, then check membership.

## 4. Write the snapshot

Overwrite `data/rankings.json` with this shape. Keep the top-level keys and field order the same as the existing file:

```json
{
  "generatedAt": "<current ISO timestamp>",
  "source": {
    "rankings": "OpenRouter GET /datasets/rankings-daily (period=week, modality=text)",
    "models": "OpenRouter GET /models",
    "strength": "Artificial Analysis Intelligence Index v5.1.1 (via OpenRouter /models benchmarks)",
    "zdr": "OpenRouter GET /models?zdr=true (model has at least one zero-data-retention endpoint)"
  },
  "strengthVersion": "5.1.1",
  "period": { "type": "week", "date": "<latest date>" },
  "blendRatio": { "input": 3, "output": 1 },
  "models": [ ... 20 entries ... ]
}
```

Write the file with valid JSON. Do not add other fields.

## 5. Verify

Run `npm run build` in `app/`. It must finish with no errors.

## 6. Report

Reply with a short summary:

- snapshot date and number of models written
- the cheapest model by blended cost
- any models with `strength` set to null
- any excluded leaderboard rows that had no metadata match

Remind me to run `npm run dev` in `app/` to view the updated table.

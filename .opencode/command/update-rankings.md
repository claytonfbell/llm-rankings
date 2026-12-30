---
description: Refresh the OpenRouter LLM model rankings snapshot (data/rankings.json)
---

Refresh the LLM model rankings snapshot used by the app in this project.

Use the OpenRouter MCP tools for all data. Do not use web search or guess any values.

## 1. Fetch the weekly rankings

Call `GET /datasets/rankings-daily` with `period=week` once for each modality: `text`, `image`, `image_output`, and `audio`. Each row has `date`, `model_permaslug`, and `total_tokens`.

- For each response, keep only rows for that response's latest `date`.
- Drop `model_permaslug` equal to `other`.
- Drop any slug containing `:free`.
- Merge the four responses by `model_permaslug`. If a slug appears more than once, keep the largest `total_tokens`.

## 2. Fetch model metadata

Call `GET /models` with no `limit` so all models come back in one call. Each `canonical_slug` can be shared by several catalog entries (the base model, `:tee`, `:batch`, and others), so match carefully:

- Ignore any `id` that starts with `~`, or ends with `:batch`, `:free`, `:thinking`, or `:extended`.
- Base row: the entry whose `id` has no `:` in it.
- TEE row: the entry whose `id` ends with `:tee`, if one exists.
- Skip any leaderboard slug with no matching base entry.

## 3. Filter by output

Keep a base row or TEE row only if `architecture.output_modalities` is exactly `["text"]`. Models that also produce image, audio, or other output are dropped.

## 4. Compute each entry

Sort the kept rows by `tokens` (highest first). `rank` is the position after sorting (1, 2, 3, ...). A TEE row takes the same `tokens` as its base model and sorts directly after it.

For each row:

- `id`: model `id`
- `name`: model `name`
- `provider`: the part of `id` before the first `/`
- `tokens`: the slug's `total_tokens` from step 1, as a number
- `inputPerM`: `pricing.prompt` × 1,000,000, rounded to 6 decimals (null if missing)
- `outputPerM`: `pricing.completion` × 1,000,000, rounded to 6 decimals (null if missing)
- `blendedPerM`: `(3 × inputPerM + outputPerM) / 4`, rounded to 6 decimals (null if either price is null)
- `strength`: `benchmarks.artificial_analysis.intelligence_index`, or from the `/benchmarks` row for the `canonical_slug` if that is missing (null if neither exists)
- `strengthEffort`: from `GET /benchmarks?source=artificial-analysis&task_type=intelligence&max_results=200`. Find the row whose `model_permaslug` equals the model's `canonical_slug`. Take the first item in the parentheses of its `display_name` (for example `"Claude Opus 5.6 (Max, Default Fallback)"` gives `Max`, and `"DeepSeek V4.1 Flash 1214 (Non-reasoning)"` gives `Non-reasoning`). Use null if there is no row or no parentheses.
- `inputModalities`: `architecture.input_modalities`
- `outputModalities`: `architecture.output_modalities` (always `["text"]` after step 3)
- `contextLength`: `context_length`
- `zdr`: `true` if the model's `id` appears in `GET /models?zdr=true` (a model with at least one zero-data-retention endpoint), otherwise `false`. Fetch that list once, then check membership. Check each row's own `id`, so a TEE row uses its own result.

## 5. Write the snapshot

Overwrite `data/rankings.json` with this shape. Keep the top-level keys and field order the same as the existing file:

```json
{
  "generatedAt": "<current ISO timestamp>",
  "source": {
    "rankings": "OpenRouter GET /datasets/rankings-daily (period=week; modality text, image, image_output, audio, merged by model; text-only output kept; :batch excluded)",
    "models": "OpenRouter GET /models (base model and :tee variant rows joined by canonical_slug)",
    "strength": "Artificial Analysis Intelligence Index v5.1.1 (via OpenRouter /models benchmarks)",
    "zdr": "OpenRouter GET /models?zdr=true (model has at least one zero-data-retention endpoint)"
  },
  "strengthVersion": "5.1.1",
  "period": { "type": "week", "date": "<latest date>" },
  "blendRatio": { "input": 3, "output": 1 },
  "models": [ ... one entry per kept row ... ]
}
```

Write the file with valid JSON. Do not add other fields.

## 6. Verify

Run `npm run build` in `app/`. It must finish with no errors.

## 7. Report

Reply with a short summary:

- snapshot date and number of models written, and how many are `:tee` rows
- the cheapest model by blended cost
- any models with `strength` set to null
- any leaderboard slugs that were skipped because no base metadata matched, or because their output was not text only

Remind me to run `npm run dev` in `app/` to view the updated table.

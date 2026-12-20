# Model bake-off (Phase 2) — procedure

Pick each job's model by cost-vs-accuracy on a small labelled set, not by reputation. The cheapest model that clears the accuracy bar wins. Re-run when a new candidate model appears.

## Build the test set
- 50 records from real source text. The Wikipedia "List of shipwrecks of Cornwall" pages (and their decade/century sub-pages) are a free, text-ready corpus for a first pass — fetch raw wikitext via `api.php?action=parse&prop=wikitext`.
- Gold labels = field values (`ship_name, date, tonnage, cargo, type, location`) extracted by a strong reference model (e.g. `anthropic/claude-sonnet-5.5`) with a strict-schema prompt: "null when absent, never guess". Flag ~20 records for Leif to spot-check; all bake-off results stay provisional until he does.
- **Put the YEAR in the source text handed to the model** (`Year 1790. ...`). A bullet alone has no year (it lives in the section header), so date extraction silently returns null otherwise.

## Calling OpenRouter
- Provider is `auto` → OpenRouter; auth is already configured in the environment.
- `GET https://openrouter.ai/api/v1/models` — list models + pricing (free).
- `POST https://openrouter.ai/api/v1/chat/completions` — inference; `temperature: 0` for deterministic extraction.
- Pricing strings are dollars PER TOKEN (e.g. `0.0000002`); multiply by 1e6 for $/Mtok. `0.00000002` = $0.02/Mtok, `0.00000015` = $0.15/Mtok.

## Candidate shortlist (extraction job)
`deepseek/deepseek-v4.1-flash` · `qwen/qwen4-35b-a3b` · `mistralai/mistral-5-flash` · `anthropic/claude-haiku-5.5`.

## Scoring
Field-level accuracy vs gold across all 50 records; the gate is 90% of fields. Normalize before comparing: `date` can come back integer vs string; match `type` on a canonical keyword (steamer/brig/schooner/…); match `cargo`/`location` by substring. `None` vs `None` counts as correct.

## Pitfalls (each fakes the result — verify before trusting a score)
- **JSON truncation**: batching too many records under a low `max_tokens` cuts a verbose model's JSON array mid-way, the parser returns empty, and the model "scores" 0% on every non-null field. Batch ≤12 records and/or raise `max_tokens`; probe 1–2 records first to confirm the model emits parseable JSON.
- **Schema non-compliance**: some flash models silently drop records or rename keys. Count records returned (want N of N); a model returning fewer fails regardless of per-field score.
- **Failed JSON parse is indistinguishable from "wrong"** — a generic `re.search(r'\[.*\]')` that finds nothing yields an empty dict. Any model that needed a second run is suspect until you have read its raw output.

## Current default
`qwen/qwen4-35b-a3b` cleared 97%+ and is the cheapest of the passing family — use it as the default extractor. `mistral-5-flash` dropped records and fails the strict schema. Re-verify against the live catalogue before a large run.
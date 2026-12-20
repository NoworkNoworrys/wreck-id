# Ledger — wreck identification project

## Spending caps (Leif approved 19 Dec 2026)
Bake-off £10 · Matching £15 · Daily £15. Stop at 80% of each.

## Environment
`OPENROUTER_API_KEY` in `~/.hermes/.env`, provider `auto` → OpenRouter. Multi-model bake-off + different-family Skeptic runnable.

## Session spend — 19/20 Dec 2026 (overnight, unattended)
All paid calls tracked; everything else (WFS data pull, Wikipedia fetch, parsing, geocoding) is free.

| Step | Model | $ est |
|---|---|---|
| Skeptic on Poitiers + Girdleness | claude-sonnet-5.5 | 0.031 |
| Gold extraction (test set) | claude-sonnet-5.5 (2 attempts) | 0.103 |
| Bake-off (first run, truncated) | 4 cheap models | 0.013 |
| Bake-off (final, clean) | 4 cheap models | 0.014 |
| Extract 208 stretch entries | qwen4-35b-a3b | 0.004 |
| Skeptic on top 7 leads | claude-sonnet-5.5 | 0.050 |

**Total: ≈ $0.215 (~17p).** Well inside every cap.

## Bake-off result (extraction, 50-record test set)
- **qwen/qwen4-35b-a3b — 97.7%, cheapest → WINNER** (picked for the pipeline)
- deepseek/deepseek-v4.1-flash — 97.0% (also passes)
- anthropic/claude-haiku-5.5 — 97.3% (passes, pricier)
- mistralai/mistral-5-flash — 80%, dropped 12/50 records → REJECTED (fails strict schema)

Three models cleared the 90% field-accuracy gate.

## Key results
- Skeptic downgraded Poitiers and Girdleness to "unresolved" (candidates, not facts).
- Skeptic caught one wrong_entity (matched a wreck to the attacking U-boat, not the sunk trawler).
- No confident new identifications from the date-less wrecks — historical positions too coarse.
- Test set = test_set_50.json (20 flagged for Leif). Gold labels produced by claude-sonnet-5.5, pending Leif's spot-check.
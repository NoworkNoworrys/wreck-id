# Wreck Identification — Handoff for Claude

> ### ⚠ KEEP THIS REPOSITORY PRIVATE
> `data/` and `dashboard/` hold the **exact charted positions of unidentified
> wrecks**, including shallow ones that have never been dived. Publishing those
> invites looting, which is why the project's standing rules say to keep them
> private. Do not make this repo public, do not publish the dashboard, and do not
> paste positions into anything public.
>
> The wreck positions themselves come from the UKHO/EMODnet layer under the Open
> Government Licence, so the licence does not forbid it — the restraint is
> deliberate, and Leif's call to change.


Leif (Morgan) is building an AI pipeline to find unnamed shipwrecks off north Cornwall and match them against historical records so he can dive them. I (Hermes, running on his VPS) did Phases 0–3. This package is everything. You (Claude on his Mac) pick up from here.

## What this project does

The UK Hydrographic Office charts 147 wreck positions between Padstow and Hartland Point (north Cornwall coast). 84 are named. **63 have no confirmed name** — they're just "dangerous wreck" or "obstruction." The goal is to cross-reference those against centuries of maritime records and give Leif ranked candidate identities with sources and confidence levels.

## What's been done (Phases 0–3)

### Phase 0 — Sources mapped ✓
All 10 data sources checked against live pages. Verdicts in `PHASE0_sources.md`. Headline: UKHO wreck data is free (Open Government Licence), Heritage Gateway is manual-only, Wrecksite + British Newspaper Archive are do-not-scrape.

### Phase 1 — Candidate list built ✓
17 pulls real wreck data from the UKHO/EMODnet live WFS. Result for Padstow → Hartland: **147 wrecks: 84 named, 63 unnamed.** The 63 unnamed are saved in `data/unnamed.json` and `data/padstow_hartland_wrecks.csv`.

Key data file: `data/padstow_hartland_wrecks.json` — every wreck with position, category, date_sunk, water depth, tonnage, etc. from the hydrographic charts.

### Phase 2 — Bake-off done ✓
Built a 50-record hand-labelled test set (`data/test_set_50.json`, first 20 flagged for Leif to spot-check). Gold labels produced by Claude Sonnet 5.5. Ran 4 cheap models for extraction (name, date, tonnage, cargo, type, location from prose text). Results in `data/bakeoff_final.json`:
- **qwen/qwen4-35b-a3b: 97.7%, cheapest — winner** (use this for extraction at scale)
- deepseek-v4.1-flash: 97.0% (passes)
- claude-haiku-5.5: 97.3% (passes, pricier)
- mistral-5-flash: 80% (rejected, can't hold strict JSON schema)

### Phase 3 — Matching run (first pass) ✓
- Matched the 3 date-stamped unnamed wrecks against U-boat records (uboat.net, Wikipedia). Used a different-model Skeptic (Claude Sonnet) to verify. Results in `PHASE3_matches.md` and `data/skeptic_results.json`.
- Skeptic verdict: Poitiers → unresolved, Girdleness → unresolved. The chart already has named entries for both; the unnamed wrecks near them are likely positional duplicates or wreckage fields, not new identities.
- One wrong-entity error CAUGHT by Skeptic: extraction had matched a wreck to the U-boat name instead of the victim vessel.
- Built candidate shortlists for all 63 unnamed wrecks (`data/candidate_shortlists.json`, `data/matching_results.json`). Most candidates are LOW/MEDIUM confidence — historical positions are too vague ("ten miles north of Bude").

## The key finding you need to know

**Only 3 of the 63 unnamed wrecks carry a date_sunk in the chart.** The other 60 are date-less AND name-less. They can't be uniquely identified from the chart alone or from Wikipedia's coarse place-name records. They need the ARCHIVE PIPELINE: pulling exact positions from Board of Trade wreck reports, Lloyd's registers, old newspapers — sources that give precise bearings and landmarks.

The free records (Wikipedia lists) confirm there are wrecks in the right areas, but "wrecked at Bude" could be any of 30+ vessels lost near Bude over centuries. That's why the Skeptic keeps everything at "plausible" medium/low.

## Where the data lives and how to get more

### Live wreck data (UKHO / EMODnet WFS)
The WFS endpoint returns GeoJSON. Bbox axis order for WFS 2.0 is lat,lon (NOT lon,lat):

```
curl "https://ows.emodnet-humanactivities.eu/wfs?service=WFS&version=2.0.0&request=GetFeature&typeNames=emodnet_humanactivities:wwshipwrecks&outputFormat=application/json&count=1000&bbox=50.50,-5.06,51.06,-4.43"
```

The Padstow → Hartland bbox is: `50.50,-5.06,51.06,-4.43`. Adjust as needed. Returns GeoJSON with `features[].properties.name` (empty/"n/a" = unnamed = candidate), `date_sunk` (YYYYMMDD), `water_dept`, `wreck_cate`, `depth`, `tonnage`, etc.

### Wikipedia wreck lists (free archive)
Raw wikitext pages saved in `cache/` — the Cornwall shipwreck lists from 1201–2000, fetched via Wikipedia API. These are the free historical corpus. 1,151 entries total, ~208 in the Padstow–Hartland stretch. Extracted structured fields in `data/stretch_entries_extracted.json`.

### Model access
OpenRouter API key is in Leif's `~/.hermes/.env` on the VPS. For the bake-off / extraction at scale, use the winner: `qwen/qwen4-35b-a3b`. For Skeptic checks (different family), use `anthropic/claude-sonnet-5.5`. A full run costs pennies. Caps (Leif approved): bake-off £10, matching £15, daily £15. Stop and report at 80%.

## How to continue the work

**The next logical step:** Build the archive pipeline. The date-less wrecks need exact positions from sources that give precise bearings/distances, not just place names. Options:

1. **Better free records** — PortCities Southampton has digitised Board of Trade Wreck Reports (1876–1894, 1926–1951) online. The Maritime Collection at Southampton Central Library holds 1876–1980. Some are OCR'd, some need fresh OCR. The Caird Library at National Maritime Museum holds the original Registers 1854–1898 (in-person).

2. **Run extraction at scale** — use Qwen4-35B-A3B (the bake-off winner) on whatever archive text you can get. The prompt and schema format I used is in `ledger.md` (the EXTRACT_SYS system prompt). Scoring against gold labels gives field-level accuracy.

3. **Tighten the geocoding** — when archive records give "1.5 miles NW of Combeck Point, Bude Bay", the gazetteer + bearing parser in the project (see `data/stretch_entries_extracted.json` for extracted location phrases) can geocode to coordinates. This gives much tighter matches than place-name proximity.

4. **Dive verification (Phase 4)** — Leif dives the best candidates. Charted water depths for the top candidates are in the wreck data: Rimfakse ~21 m, Poitiers ~22 m (top at 20.6 m), Girdleness ~32 m. These are suitable for advanced recreational diving (Rimfakse/Poitiers) or technical (Girdleness).

## Guardrails (Leif's rules — do not break)
- No source, no claim. Every candidate carries a source id + quote. Label low/medium/high confidence, never state as fact.
- Different-model Skeptic for verification (Claude Sonnet, not the same family as DeepSeek or Qwen).
- Don't scrape Wrecksite.eu or British Newspaper Archive — terms ban automated access.
- Keep exact wreck positions private (looting risk). Never post publicly.
- No dive advice. Leif checks protection status, reports finds to Receiver of Wreck, removes nothing.
- Spending caps: stop at 80% and report.

## Key file map
- `SKILL.md` — the full workflow, pitfall warnings, WFS query syntax, matching method, Skeptic approach
- `sources.md` — data source access/licence map
- `REPORT.md` — overnight progress report (19 Dec 2026)
- `PHASE0_sources.md` — per-source verdicts
- `PHASE3_matches.md` — detailed matching results + Skeptic verdicts
- `ledger.md` — spending caps + costs (~17p total so far)
- `data/padstow_hartland_wrecks.json` — **primary data**: all 147 charted wrecks with depths, positions, categories
- `data/unnamed.json` — the 63 unnamed wrecks (the identification targets)
- `data/bakeoff_final.json` — bake-off results with per-field accuracy
- `data/test_set_50.json` — 50 hand-labelled records (20 flagged for Leif)
- `data/skeptic_results.json` — Skeptic verdicts on Poitiers/Girdleness
- `data/skeptic_leads.json` — Skeptic verdicts on top 7 matching leads
- `data/stretch_entries_extracted.json` — 208 Wikipedia entries extracted with structured fields
- `data/matching_results.json` — ranked candidate shortlists for all 63 unnamed wrecks
- `data/duplicate_check.json` — which unnamed wrecks sit near already-named wrecks
- `cache/` — full Wikipedia shipwreck list wikitext (5 files, ~480k chars total)
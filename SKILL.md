---
name: wreck-identification
description: Identifying unnamed shipwrecks from chart + historical data
version: 1.0.0
author: Hermes Agent
license: MIT
metadata:
  hermes:
    tags: [shipwreck, maritime-archaeology, research, geodata, diving]
    related_skills: [grounded-citations]
---

# Wreck identification (Leif's dive research project)

## When to Use

When Leif asks to find or identify unnamed wrecks, seabed anomalies, or dive candidates off the UK coast; or to continue any phase of his shipwreck identification project. Not for general diving or general web research.

Long-running project: find unnamed wrecks and seabed anomalies off Cornwall, match them against historical loss records, and return ranked candidate identities with sources and confidence levels for Leif to review and dive.

## Workflow (phases, in order)

- **Phase 0** — map data sources: confirm access + licence terms for every source *before* any bulk download.
- **Phase 1** — build the candidate list: pull all charted wrecks/anomalies for a test stretch, flag the unnamed ones.
- **Phase 2** — archive pipeline + model bake-off: hand-label a 50-record test set, run 3–4 shortlisted models per job, pick the cheapest that clears the accuracy bar.
- **Phase 3** — match and check: Matcher proposes ranked identities, Skeptic (a *different* model family) tries to disprove each.
- **Phase 4** — dive verification (Leif only).

## Getting the wreck data (works, verified)

UKHO wreck/obstruction data is free under the Open Government Licence. Fastest path is the EMODnet Human Activities live WFS — no account, no zip download, query on demand:

```
curl "https://ows.emodnet-humanactivities.eu/wfs?service=WFS&version=2.0.0&request=GetFeature&typeNames=emodnet_humanactivities:wwshipwrecks&outputFormat=application/json&count=1000&bbox=50.55,-5.0,51.10,-4.3"
```

Returns a GeoJSON FeatureCollection. Keep these fields: `name` (empty/"n/a" = unnamed = candidate), `wreck_cate` (dangerous/non-dangerous), `date_sunk` (YYYYMMDD), `status`, `cargo`, `tonnage`, `type`, and geometry `coordinates` = [lon, lat].

Pitfall: WFS 2.0 `bbox` follows CRS axis order, which for EPSG:4326 is **lat,lon** — the bbox is `minLat,minLon,maxLat,maxLon`, NOT lon,lat. Getting it backwards returns wrecks from the wrong hemisphere.

## Matching a candidate to history (works, verified)

Match on position + date + tonnage across *multiple independent* sources, never one alone. Working sources, in order of usefulness:
1. uboat.net — WW1/WW2 U-boat loss records (ship, commander, date, tonnage).
2. Wikipedia "List of shipwrecks of Cornwall" + "List of shipwrecks in <month> <year>" — position, tonnage, casualties.
3. naval-history.net WW1 losses — verbose position ("10 miles SW of Hartland Point") + tonnage + lives lost.
4. wrecksite.eu — manual cross-check only, do not scrape.
5. Cornwall Family History Society spreadsheets (e.g. "WW1 ships sunk off Cornwall") — per-ship detail.

A charted wreck tagged "POSSIBLY"/"PROBABLY" that agrees on date + tonnage + position is a *confirmation*. An unnamed wreck that still has a `date_sunk` is the fastest win — a date collapses the candidates to one or two losses.

Skeptic check first: an *unnamed* wreck with a `date_sunk` that sits near a *named* wreck with the *same* date is usually a charting duplicate / positional offset of that named wreck, not a new loss. Before proposing a new identity, count how many vessels were actually lost in the area that day (uboat.net is definitive for 1914–18/1939–45). Only ~1/3 of unnamed wrecks carry a date at all; the date-less majority is the real identification target and can only be matched through the historical archive (Phase 2), not the chart.

Extraction names the wrong entity: a loss entry like "the trawler Homeward was sunk by gunfire from U-53" often returns "U-53" as the ship — the attacker, not the wreck. After extraction, run the Skeptic and have it name the sunk vessel specifically; correct the candidate name before it reaches a candidate list.

Prose places are not positions: "ten miles north of Bude" geocodes to a multi-km blob, so a date-less wreck matched this way is only ever low/medium confidence. A confident ID needs a Board of Trade position, a chart date, or on-site (dive) evidence. Expect a full matching run to yield *ranked candidates*, not certain names.

## Guardrails (always)

- No source, no claim: every candidate carries a source id + a short quote; label low/med/high confidence, never state an ID as fact.
- Skeptic runs on a different model family from the Matcher and sees only the claim + quoted source.
- Do not scrape Wrecksite.eu or the British Newspaper Archive — terms ban automated access; manual cross-check only.
- Exact positions were held back pending Leif's decision; on 22 Dec 2026 he decided to publish them (UKHO/EMODnet, Open Government Licence).
- No dive advice: Leif checks a site's protection status, reports finds to the Receiver of Wreck, removes nothing.

## Spending rule (hard, Leif-specific)

The plan is gated by spending caps Leif approves. "Do it all, don't wait for approval" waives the **gates**, not the **spending cap**. Run every free/deterministic step unattended; the first thing that costs paid-LLM money (Phase 2 bake-off, Phase 3 matching at scale) does NOT run until Leif approves a cap. Record every call + cost in a ledger and report an honest £0 when nothing was spent.

Environment: `OPENROUTER_API_KEY` lives in `~/.hermes/.env` (provider `auto` → OpenRouter), so a real multi-model bake-off and a different-model-family Skeptic are runnable via OpenRouter (curl / delegate_task) once Leif approves a cap. Approved caps (19 Dec 2026): Phase 2 £10, Phase 3 £15, daily £15 — stop and report at 80% of each.

## Reporting to Leif

Telegram phase updates: short plain sentences, no tables, one question at a time. Overnight/long unattended runs: one consolidated summary — what ran, what's staged, the next decision — loose detail in files, keep the message tight.

References: `references/sources.md` (source access/licence map), `references/bakeoff.md` (Phase 2 model bake-off procedure).

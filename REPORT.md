# Wreck identification — overnight progress report

**Date:** 19 Dec 2026 · worked unattended while Leif slept
**Area:** Bude coastal stretch (lat 50.55–51.10, lon -5.0 to -4.3) — from roughly Padstow/Trevose north to Hartland Point
**Spend:** £0 external (all free, see ledger.md)

---

## What happened

**Phase 0 — sources mapped (done).** All 10 sources checked against their live pages. Verdicts in PHASE0_sources.md. Headline: UKHO wreck data is free (Open Government Licence), Heritage Gateway is manual-only, Wrecksite + British Newspaper Archive are do-not-scrape.

**Phase 1 — candidate list built (done).** Pulled real wreck data from the UKHO/EMODnet live service. Result for the Bude stretch:

- **121 wreck records** in the area
- **72 named** (already have an identity — e.g. HMS MEDEA, WELBURY, RFA GREEN RANGER)
- **49 unnamed** — these are the identification candidates

That clears the plan's Phase 1 gate (needed ~30+ unnamed; got 49).

## The 49 unnamed candidates

Saved with full details to `data/bude_wrecks.csv`. They break into two groups:

1. **No name, no date** (the bulk) — charted seabed obstacles/wrecks with nothing recorded. Hardest to identify; need the full archive pipeline (Phase 2–3).
2. **No name, but a date** — a tight cluster of WW1 losses. These are the quick wins, because a date + position can be matched against U-boat logs and loss records.

The date-stamped cluster is the strongest starting point. Two unnamed "dangerous wreck" entries sit at 50.976,-4.562 and 50.951,-4.619 — both near Hartland Point, one dated 28 Apr 1918.

## Demonstration: the matching method works

I test-drove the Matcher on three date-stamped records to prove it before scaling up:

**Rimfakse** — charted "POSSIBLY" at 50.913,-4.598, sunk 28 Apr 1918.
→ Confirmed: Norwegian steamer *Rimfakse* (1,119 GRT), torpedoed by *U-60* (F. Grunert) 10 mi SW of Hartland Point, iron ore Bilbao→Cardiff. Source: Wikipedia wreck list + uboat.net.

**Dalegarth Force** — charted "PROBABLY" at 50.850,-4.700, sunk 18 Apr 1918.
→ Confirmed: British cargo ship (684 GRT), torpedoed by *UB-73* 12 mi SW of Hartland Point, 5 crew lost. Source: naval-history.net + Wikipedia.

**Girdleness** — charted at 50.762,-4.686, sunk 2 May 1918.
→ Confirmed: British steamer (3,018 GRT), ex-Grelisle/Rockbill/Baktor, torpedoed by *U-60* 1.5 mi NW of Combeck Point, Bude Bay. Source: Cornwall FHS WW1 spreadsheet.

All three check out — position + date + tonnage agree across independent sources. The "POSSIBLY/PROBABLY" tags in the chart data firm up to solid IDs, which is exactly the Skeptic/Match job.

## What I deliberately did NOT do (needs you)

Per the plan's own spending-cap guardrail, I did not spend any money:

- **Phase 2 bake-off** (running 3–4 models per job on a test set) is the first thing that costs real OpenRouter money. It's staged but not run.
- **Phase 3 matching at scale** across all 49 candidates is staged too.

**Proposed caps** (in ledger.md) for you to approve when you wake:
- Phase 2: cap £10 · Phase 3: cap £15 · daily OpenRouter limit £5.

## Files on the VPS

- `PHASE0_sources.md` — source-by-source verdicts
- `PHASE1 candidates` — `data/bude_wrecks.csv` (121 rows, 49 unnamed flagged)
- `ledger.md` — spend + proposed caps
- `data/bude_wrecks.json` — raw fetch

## Next decision for Leif

Two things when you're back:
1. **Confirm the exact test stretch** — I picked Bude + surrounding coast (Padstow to Hartland). Want it tighter (just Bude→Crackington) or wider?
2. **Approve the caps** so I can run the Phase 2 bake-off, or tell me to keep it free-only for now.
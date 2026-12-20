# Project State — quick reference

**Padstow → Hartland Point, north Cornwall. 147 charted wrecks: 84 named, 63 unnamed.**

## Done
- All 10 data sources verified and mapped (free/restricted).
- Candidate list built (63 unnamed, positions + chart categories + depths).
- Bake-off: Qwen4-35B-A3B wins extraction at 97.7%, $0.0008/run.
- 50-record test set built (20 flagged for Leif to spot-check).
- 3 date-stamped unnamed wrecks matched → Skeptic says unresolved (positions don't settle).
- 60 date-less unnamed wrecks → candidate shortlists exist but all MEDIUM/LOW confidence.

## Dashboard (20 Dec 2026)
- Full register of all 147 added (was: only the 63 unnamed had a table).
- Dossiers now render the UKHO `circumstan` text, which the page had been dropping.
- 7 photographs on 6 records, from Commons/Wikipedia, licence and credit shown.
- **Fixed: a `ReferenceError` in the map code had been aborting the whole script**,
  so the map drew no markers and every section below it was empty. Verify with
  `node tools/check-dashboard.js` after any page edit.
- Source caveat: `circumstan` is truncated at 188 chars and `surveying_` at 192
  by the EMODnet layer itself — confirmed against the live WFS.

## Next
- Archive pipeline: Board of Trade reports, Lloyd's registers for exact positions.
- Or dive verification (Rimfakse ~21 m, Poitiers ~22 m are the shallowest candidates).
- Or spot-check the 20 labelled test records (data/test_set_50.json, flag=for_leif_check).

## Caps
Bake-off £10 · matching £15 · daily £15. Spent ~17p so far.
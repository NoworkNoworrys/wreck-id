# Unconfirmed Shipwrecks — Padstow to Hartland Point, North Cornwall

63 unnamed wrecks on the UK Hydrographic Office charts, cross-referenced against historical records. Every ID is a **candidate** with a confidence level, never stated as fact.

## Key files
- **unconfirmed_wrecks.csv** — all 63 with coordinates, depth, category, best candidate, and confidence
- **dive_shortlist.csv** — the 13 in diveable depths (≤35 m), ranked shallowest first
- **top_candidates.md** — the 5 strongest leads with stories and depth info

## Data sources
- Wreck positions: UKHO/EMODnet (Open Government Licence / CC-BY 4.0)
- Historical records: Wikipedia Cornwall shipwreck lists, uboat.net, naval-history.net, crewlist.org.uk, Southampton Plimsoll archive (Board of Trade wreck reports 1876–)
- Model bake-off winner: Qwen4-35B-A3B at 97.7% extraction accuracy (OpenRouter)

## Confidence labels
- **HIGH**: candidate geocodes within ~1.5 km of the wreck (still unverified — no Skeptic review on most)
- **MEDIUM**: plausible by area, but historical position too vague for certainty
- **LOW**: multiple candidates in the same area, or very weak match

## Guardrails
- Positions kept private (this repo is private — do not republish exact wreck coordinates publicly)
- No dive advice. Check protection status. Report finds to Receiver of Wreck. Remove nothing.
- Every candidate carries a source reference (historical record + year).

Built by Hermes Agent + Leif, Dec 2026. Contact: raise an issue or DM.

# Dashboard

`dashboard/index.html` — single self-contained page, all data embedded. Open it
directly in a browser (no server, no build step).

Rebuild the embedded data after changing anything in `data/`:
see the payload builder notes in the project history — it joins
`padstow_hartland_wrecks.json` (chart records) with `matching_results.json`
(candidate shortlists, index-aligned to the 63 unnamed) and writes
`data/dashboard.json`, which is injected into the page.

⚠ Contains exact charted positions of unidentified wrecks. Do not publish.

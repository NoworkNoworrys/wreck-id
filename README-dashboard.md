# Dashboard

`dashboard/index.html` — single page, all data embedded. Open it directly in a
browser (no server, no build step). `dashboard/photos/` holds the images it
references by relative path, so the page works offline.

## What it shows

- **The wreck map** — all 147 charted positions. Named wrecks are grey dots,
  unnamed ones accent-coloured. Click any marker for its dossier.
- **Every charted wreck** — the full register of 147, searchable and sortable,
  with position, depth, type, tonnage and a thumbnail where a photograph exists.
  Search covers the UKHO survey and circumstances free text, not just names, so
  searching "regina" also finds the unnamed wreck whose survey note lists her as
  a candidate.
- **All 63 targets** — the unnamed wrecks only, with candidate shortlists.
- Charts, judged leads, sources, the historical loss register, known problems.

## Rebuilding after a data change

    python3 tools/rebuild-payload.py

That merges `data/photos.json` into `data/dashboard.json` and re-injects the
result into the `<script id="payload">` block in `index.html`. **The page will
not change until you run it** — the data lives inside the HTML.

It refuses to run if `photos.json` points at a wreck id that does not exist or
an image file that is not on disk.

## Verifying it

There is no usable browser on this Mac (screen-recording and automation
permissions are not granted), so the page is checked by running its own
JavaScript against a stub DOM:

    node tools/check-dashboard.js

It asserts 147 rows, 147 map markers, the filter counts, and that dossiers
render with their photographs and circumstances text. **Run it after any edit to
the page.** On 20 Dec 2026 it caught a `ReferenceError` in the map code that had
been aborting the entire script — the map drew nothing and every section below
it stayed empty. `node --check` does not catch that class of bug; only running
the code does.

## Photographs

Six of the 147 records carry a photograph (seven images). Sources are Wikimedia
Commons and Wikipedia; every image is public domain or CC BY / CC BY-SA, and the
credit and licence are shown in the dossier beside it. Matches were accepted
only where the source ties the image to the vessel by loss date or an explicit
identifier. `data/photos.json` is the source of truth and also records what was
rejected and why.

Contains the exact charted positions of unidentified wrecks, published under the
Open Government Licence (Leif's decision, 22 Dec 2026).

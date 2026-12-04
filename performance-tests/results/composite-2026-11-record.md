# November 2026 refresh — merged table of record (built 2026-11-19)

The table of record for the November refresh, merging three measurement sets (draft until Andrew
reviews; the A31 expand-scenario redesign it depends on is uncommitted):

| Rows | Source | Code state |
|---|---|---|
| All scenarios except Expand, the 7 non-Solid apps | the 2026-11-15 quiet-machine run (`composite-2026-11-15.md` and its CSVs) | 84045d5 |
| All scenarios except Expand, Solid + Solid 2 | the 2026-11-19 post-A30 run (`composite-2026-11-19.md` and its CSVs) | a75708c (cell subtrees update in place) |
| **Expand (20 toggles), all 9 apps** | new 2026-11-19 run of the redesigned scenario (A31 draft) | a75708c + uncommitted A31 harness change |

Merging Nov 15 and Nov 19 rows is justified by the Nov 19 run reproducing the Nov 15 medians for
the non-Solid apps on every scenario (e.g. Preact Page 323 both runs, Svelte 275 vs 277,
detail-cycle React 947 vs 946, warm load React 176 vs 177) — same machine, same protocol, iDrive
paused. Machine: i7-8850H ×12, Chromium 156.0.8078.4, Node 24.22.2; antivirus, Spotlight and iDrive
off; 1 warm-up + 5 measured rounds, shuffled, fresh context per run, idle-CPU gate ≤ 25%.

## Datasets

| File | What | Used for |
|---|---|---|
| `aggregated-2026-11-15T00-42-36-854Z.csv` | Nov 15 full run | filter, clear, to detail, back, page — non-Solid rows |
| `aggregated-2026-11-15T00-55-42-165Z.csv` | Nov 15 load + detail-cycle re-run | warm load, detail cycle — non-Solid rows |
| `aggregated-2026-11-15T00-45-49-019Z.csv` | Nov 15 cold-browser load | cold load — non-Solid rows |
| `aggregated-2026-11-19T02-51-07-418Z.csv` | Nov 19 full run (post-A30) | filter, clear, to detail, back, page, detail cycle — Solid rows |
| `aggregated-2026-11-19T03-13-52-919Z.csv` | Nov 19 warm load (iDrive paused) | warm load — Solid rows |
| `aggregated-2026-11-19T03-17-14-655Z.csv` | Nov 19 cold-browser load (iDrive paused) | cold load — Solid rows |
| `aggregated-2026-11-19T04-01-34-392Z.csv` | **new 20-toggle expand run, all 9 apps** | the whole Expand row |
| `bundle-sizes-2026-11-15T00-56-22-415Z.json` + post-A30 Solid rebuild | gzip -9 JS+CSS | bundle table |

## Composite (geomean of median ÷ best ranked median, per scenario)

1.00 = best ranked framework in every scenario. `*` = preview, not ranked (scored against the same
baselines). Not comparable to the Nov 15 composite column: the Expand column changed definition
(see footnote 1) and the Solid rows carry the A30 correction.

| Framework | Composite | Load | Filter | Clear | Expand | To detail | Back | Page | Detail cycle |
|---|---|---|---|---|---|---|---|---|---|
| Svelte | **1.13** | 1.52 | 1.00 | 1.04 | 1.00 | 1.04 | 1.28 | 1.17 | 1.05 |
| Preact | **1.13** | 1.00 | 1.14 | 1.22 | 1.32 | 1.07 | 1.00 | 1.37 | 1.01 |
| React | **1.18** | 1.17 | 1.16 | 1.00 | 1.36 | 1.04 | 1.01 | 1.26 | 1.53 |
| Solid 2 * | 1.25 | 1.88 | 1.57 | 1.32 | 0.83 | 1.14 | 1.68 | 0.93 | 1.04 |
| Lit | **1.27** | 1.24 | 1.29 | 1.17 | 1.29 | 1.10 | 1.66 | 1.50 | 1.00 |
| Vue | **1.27** | 1.32 | 1.40 | 1.42 | 1.27 | 1.00 | 1.26 | 1.57 | 1.02 |
| Solid | **1.28** | 1.51 | 1.72 | 1.45 | 1.06 | 1.05 | 1.66 | 1.00 | 1.01 |
| Vue Vapor * | 1.36 | 1.83 | 1.41 | 1.46 | 1.23 | 1.07 | 1.50 | 1.54 | 1.05 |
| Angular | **1.43** | 2.11 | 1.23 | 1.35 | 1.35 | 1.25 | 1.85 | 1.50 | 1.08 |

Primary metrics: load `time_to_table`, filter `filter_duration`, clear `clear_duration`,
**expand `total_toggle_duration` (new, A31)**, to detail `total_navigation_time`,
back `total_back_navigation_time`, page `page_transition_1_next`, detail cycle `initial_detail_load`.

## Medians (ms)

Provenance: every row is Nov 15 data for the 7 non-Solid columns and Nov 19 (post-A30) data for the
Solid and Solid 2 columns, except **Expand (20 toggles)**, which is the new Nov 19 run for all 9.

| Scenario | Angular | React | Svelte | Solid | Lit | Vue | Preact | Vapor * | Solid 2 * |
|---|---|---|---|---|---|---|---|---|---|
| Initial load (warm) | 320 | 177 | 230 | 228 | 188 | 201 | 152 | 277 | 285 |
| Initial load (cold browser) | 328 | 180 | 249 | 229 | 189 | 207 | 156 | 283 | 281 |
| Filter | 123 | 116 | 99 | 171 | 129 | 139 | 114 | 140 | 156 |
| Clear filters | 362 | 268 | 279 | 388 | 314 | 380 | 327 | 392 | 354 |
| Expand (20 toggles) | 1807 | 1819 | 1339 | 1424 | 1729 | 1706 | 1765 | 1653 | 1116 |
| To detail | 227 | 189 | 189 | 192 | 201 | 182 | 194 | 194 | 207 |
| Back to list | 347 | 189 | 240 | 313 | 312 | 237 | 188 | 282 | 316 |
| Page (1st next) | 353 | 298 | 277 | 236 | 353 | 371 | 323 | 363 | 219 |
| Detail cycle (initial load) | 668 | 946 | 651 | 624 | 619 | 633 | 623 | 648 | 644 |
| Detail cycle (avg next/prev) | 20 | 16 | 19 | 11 | 13 | 10 | 25 | 19 | 14 |

## Bundle size (gzip -9, JS + CSS, KB)

Nov 15 values; Solid and Solid 2 re-measured after A30 (+0.1 KB on `/list` each, whole build unchanged).

| | Angular | React | Svelte | Solid | Lit | Vue | Preact | Vapor * | Solid 2 * |
|---|---|---|---|---|---|---|---|---|---|
| Loaded by `/list` | 90.6 | 95.6 | 50.3 | 31.1 | 22.9 | 46.6 | 20.5 | 70.9 | 53.9 |
| Whole build | 95.4 | 101.5 | 56.3 | 35.2 | 22.9 | 50.8 | 24.0 | 75.3 | 58.2 |

## Footnotes / caveats

1. **The Expand column changed definition (A31 draft).** It is now the total duration of 20
   expand/collapse cycles across 20 different truncated rows, each action waiting for its own paint.
   The December and Nov 15 single-toggle numbers were frame-quantized (bins at ~5/17/27 ms; Svelte's
   and Vapor's 5-round medians flipped bins between runs), so **totals are not comparable across the
   redefinition**. Total ÷ 20 may be quoted as a rough per-toggle cost (e.g. React ~91 ms per
   expand+collapse cycle, Solid 2 ~56 ms). React/Preact pay a full-table re-render per toggle (A27:
   expand state lives on the list page); the Solid apps update only the toggled cell after A30, which
   is why they and Svelte lead this column.
2. **Expand noise**: Solid 2 CV 25.1% (min 933, max 1794), Angular 16.0%, Solid 14.3% — medians
   quoted; the other six are at 4–11%. Re-measure those three before quoting their expand totals
   to a finer grain than ~15%.
3. **Carried from Nov 15**: React's Detail-cycle 1.53 is React 19's Suspense reveal throttle (A29
   footnote); `initial_detail_load` has a ~500 ms networkidle floor compressing ratios; React's Page
   median is two-valued (~150 vs ~300; both runs); A27 footnotes apply to filter, clear, expand,
   back and page.
4. **Solid rows measure a75708c** (A30, cell subtrees update in place); the other rows measure
   84045d5. The A31 harness change this file's Expand row depends on is uncommitted at the time of
   writing, as is this file.

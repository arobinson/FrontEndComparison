# Quiet-machine run, 2026-11-19 (Solid cell-reuse correction, draft A30)

**Why this run exists:** re-run after fixing cell-subtree recreation in both Solid apps (see
`page-scenario-debug-notes.md` and draft changelog entry A30). Measured with the fix as the only
working-tree change on top of 84045d5 (the results JSON records `gitDirty: true` for that reason);
the fix then landed unchanged as **a75708c**. Produced by the same protocol as
`composite-2026-11-15.md`; supersedes it for the Solid/Solid 2 rows.

Machine: i7-8850H ×12, Chromium 156.0.8078.4, Node 24.22.2. Antivirus and Spotlight off, other apps closed.
Protocol: 1 warm-up + 5 measured rounds per scenario, frameworks shuffled per round, fresh context per run,
idle-CPU gate ≤ 25% (0 of 360 runs flagged; the gate waited out three spikes while apps were closing).

## Datasets

| File | What | Use |
|---|---|---|
| `results-2026-11-19T02-51-07-418Z.json` | full run, 9 apps × 8 scenarios, warm browser | scenarios 02–07, 09, detail cycle |
| `aggregated-2026-11-19T03-13-52-919Z.csv` | re-run of `initial-page-load`, warm, iDrive paused (supersedes T02-55 and T03-07; see caveat 1) | warm load row |
| `aggregated-2026-11-19T03-17-14-655Z.csv` | `initial-page-load`, cold browser, iDrive paused (supersedes T02-59) | cold load row |

## Composite (geomean of median ÷ best ranked median, per scenario)

1.00 = best ranked framework in every scenario. `*` = preview, not ranked (scored against the same baselines).
**Caveat: the Composite column is not directly comparable to 2026-11-15's** — Expand's best-ranked median
landed in the low frame bin this run (Svelte 6 ms vs 17 on Nov 15), which inflates every other app's Expand
ratio by ~3× and drags their composites up (caveat 2). Per-scenario columns other than Expand compare fine.

| Framework | Composite | Load | Filter | Clear | Expand | To detail | Back | Page | Detail cycle |
|---|---|---|---|---|---|---|---|---|---|
| Svelte | **1.13** | 1.52 | 1.00 | 1.02 | 1.00 | 1.06 | 1.31 | 1.17 | 1.05 |
| Solid 2 * | 1.19 | 1.90 | 1.13 | 1.24 | 0.82 | 1.20 | 1.65 | 0.93 | 1.04 |
| Preact | **1.31** | 1.00 | 1.06 | 1.14 | 5.10 | 1.00 | 1.00 | 1.37 | 1.00 |
| Solid | **1.38** | 1.52 | 1.24 | 1.36 | 2.78 | 1.12 | 1.63 | 1.00 | 1.01 |
| React | **1.38** | 1.17 | 1.12 | 1.00 | 4.72 | 1.07 | 1.02 | 1.28 | 1.53 |
| Lit | **1.45** | 1.24 | 1.00 | 1.29 | 4.50 | 1.09 | 1.65 | 1.51 | 1.00 |
| Vue | **1.49** | 1.33 | 1.38 | 1.35 | 4.62 | 1.06 | 1.26 | 1.53 | 1.02 |
| Vue Vapor * | 1.57 | 1.86 | 1.24 | 1.37 | 4.47 | 1.01 | 1.52 | 1.61 | 1.05 |
| Angular | **1.67** | 2.17 | 1.47 | 1.34 | 4.27 | 1.22 | 1.72 | 1.44 | 1.08 |

Primary metrics (harness defaults): load `time_to_table`, filter `filter_duration`, clear `clear_duration`,
expand `expand_duration`, to detail `total_navigation_time`, back `total_back_navigation_time`,
page `page_transition_1_next`, detail cycle `initial_detail_load`.

## Medians (ms)

| Scenario | Angular | React | Svelte | Solid | Lit | Vue | Preact | Vapor * | Solid 2 * |
|---|---|---|---|---|---|---|---|---|---|
| Initial load (warm) | 325 | 176 | 229 | 228 | 186 | 199 | 150 | 279 | 285 |
| Initial load (cold browser) | 322 | 172 | 252 | 229 | 189 | 205 | 149 | 283 | 281 |
| Filter | 203 | 154 | 138 | 171 | 138 | 191 | 146 | 171 | 156 |
| Clear filters | 384 | 286 | 291 | 388 | 367 | 385 | 324 | 391 | 354 |
| Expand | 26 | 28 | 6 | 17 | 27 | 28 | 31 | 27 | 5 |
| To detail | 210 | 184 | 183 | 192 | 188 | 182 | 172 | 173 | 207 |
| Back to list | 331 | 195 | 251 | 313 | 317 | 242 | 192 | 292 | 316 |
| Page (1st next) | 340 | 302 | 275 | **236** | 356 | 362 | 323 | 380 | **219** |
| Detail cycle (initial load) | 667 | 947 | 651 | 624 | 619 | 631 | 622 | 649 | 644 |
| Detail cycle (avg next/prev) | 19 | 20 | 17 | 11 | 11 | 10 | 26 | 16 | 14 |

**The headline (what this run was for):** Page (1st next) Solid **411 → 236 ms** and Solid 2 **440 → 219 ms**
— from the last two places to the top two. Clear filters Solid 427 → 388, Solid 2 451 → 354. Solid 2's Expand
16 → 5 ms is also the fix (an expand toggle no longer rebuilds cell subtrees). Non-Solid rows reproduce the
Nov 15 run closely on every scenario except Load (Preact Page 323 both nights, Svelte 275 vs 277, Lit 356 vs 353,
detail-cycle React 947 vs 946), which is the comparability evidence for attributing the Solid deltas to the fix.

## Bundle size (gzip -9, JS + CSS, KB)

Only the two Solid apps were rebuilt; other rows carried from 2026-11-15 (builds byte-identical).

| | Angular | React | Svelte | Solid | Lit | Vue | Preact | Vapor * | Solid 2 * |
|---|---|---|---|---|---|---|---|---|---|
| Loaded by `/list` | 90.6 | 95.6 | 50.3 | 31.1 | 22.9 | 46.6 | 20.5 | 70.9 | 53.9 |
| Whole build | 95.4 | 101.5 | 56.3 | 35.2 | 22.9 | 50.8 | 24.0 | 75.3 | 58.2 |

(Solid +0.1 KB and Solid 2 +0.1 KB on `/list` from the accessor-based cell API; whole-build unchanged at 0.1 KB resolution.)

## Open questions / caveats

1. **Initial-load needed iDrive paused.** The load rows above are from the final warm + cold passes with
   iDrive paused: CV 0.4–4.8%, and they land on the Nov 15 numbers (warm React 176 vs 177, Lit 186 vs 188,
   Solid 228 vs 229; cold Svelte 252 vs 249). Three earlier attempts (two warm, one cold) while iDrive was
   merely idle-but-resident were bimodal — per-round minimums at the Nov 15 medians, medians ~1.4× higher,
   CV 10–30% — because its intermittent background I/O hit some rounds; the main run's other scenarios were
   unaffected (their rows reproduce Nov 15). Lesson for future runs: pause iDrive explicitly, "already backed
   up today" is not enough. Superseded CSVs (T02-55, T02-59, T03-07) kept in results/ for the record.
   Solid 2's warm load 285 vs 276 on Nov 15 is within round-to-round spread, not a measured regression from A30.
2. **Expand is frame-quantized** (Nov 15 caveat 3): Svelte's two-valued 6-vs-17 ms median landed low tonight,
   so Expand ratios ≥4 are a frame artifact, not 4× work — absolute spreads are ~20 ms. Solid 2's 5 ms and
   Solid's 17 ms (min 5) are real improvements from A30, same caveat on magnitude.
3. **React Page is two-valued again** (149 vs ~305; CV 22.9%, median 302) — Nov 15 caveat 3's React 150-vs-300.
   Solid 236 (CV 2.7%) and Solid 2 219 (CV 11.9%, one 290 outlier) are tight by comparison.
4. **A27/A29 footnotes** from the Nov 15 file still apply (list state in the URL; React's Suspense reveal
   throttle in detail cycle).
5. Measured with the A30 fix uncommitted (hence `gitDirty` in the results JSON); the identical code landed as
   commit a75708c, so the numbers map to that commit.

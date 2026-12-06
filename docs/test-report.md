# Test report

As of 2026-11-08, updated for QA round 2 (LANG-2 and COPY-1, the QA round 2 commit, see git log) on top of the QA fix batch `34903e2` (UX-1, LANG-1, nav "Soon" badge, approval wording). Every number gives its source. No automated test here ran against a live URL. The live site was checked by hand; see "Manual post-deploy QA (live site)" below.

## Holdout 4 record (2026-12-07)

Source: `npx vitest run` on branch `holdout-4` (on `rules-9`), Windows 11, Node 24.19.0: **3,991 tests in 73 files, 3,991 passed**, three runs in a row (35.2, 34.4 and 33.2 s). Before (`rules-9`, 4bb3c49): 3,957 in 72 files. The 34 added tests: 6 in the new `src/lib/agents/eval/holdout4.test.ts` (it never runs the rules), 25 in `baseline.test.ts` (the 24 holdout 4 cases compared with their record, output with output, plus a coverage check; no case changed), 2 in `records.test.ts` and 1 in `page.test.ts` (one test per source file, for the new `holdout4.ts`).

- **Blind holdout 4:** ran once against `redFlag.ts` `f07120c42ecf93e4` (the rules v3 freeze); 21 of 24 matched their labels. See "Holdout 4 (consumed, blind) and the pass bar" below. It is not blind to the two new patterns (GAP-9, GAP-10).
- **No rule, regex, label or threshold changed.** `redFlag.ts` is byte-identical (sha256 prefix `f07120c42ecf93e4`).
- `npm run check`: test, typecheck, lint, build and check:no-bypass all passed.

## Rules v3: gift card (GAP-9) and salary deduction (GAP-10), RF-001 only (2026-12-01)

Owner approval (Manoj Rajan, 2026-12-01) for `src/lib/agents/redFlag.ts`, two items only. Tuned, not blind: the cases were written with the fix, and no holdout was run on it. `scoring.ts` is unchanged, the rules stay deterministic with no model, and the new RF-001 patterns are not in the client bundle (see below).

Source: `npx vitest run` on branch `rules-9`, Windows 11, Node 24.19.0: **3,957 tests in 72 files, 3,957 passed**, three runs in a row (63.6, 65.2 and 76.6 s, on a busier machine than the earlier runs). Before (`main` after merge #8, `d1f0429`): 3,840 in 71 files, which includes the one test merge #8 added (the favicon rewrite). The 117 added tests: 21 in the new `src/lib/agents/redFlag.rules9.test.ts`, and one per new case in the suites that loop over the dev set (`eval.test.ts`, `baseline.test.ts`, `coverage.test.ts`, `textScript.test.ts`, `autoRedact.test.ts`, `verification.test.ts`).

- **Dev eval:** 55 cases (43 plus 12: G01 to G06 gift card, D01 to D06 salary deduction; 3 scam and 3 genuine for each item). 54 of 55 passed (S12 is still the known miss); TP 23, FP 1, FN 1, TN 30; precision and recall 23 of 24. Tuned, not blind. `docs/technical-evidence.md` has the same counts.
- **Baseline guard** (`baseline.test.ts`): the 43 earlier dev cases, the holdout 1, holdout 2 and holdout 3 cases, the 4 sample offers, the 2 agent fixtures and the hero examples all keep exactly the outcome they had: no existing case changed. The 12 new cases were added to `baseline.json` (additions only, no existing entry touched) with the outcome the rules gave them before the change: all 12 scored 0, Low, no finding. Only these changed: G01 to G03 and D01 to D03 (now 60, High, RF-001), and the two gift-card warnings G04 and G06 (still 0, Low, now with the 0-point RF-001-W). G05 and D04 to D06 are unchanged.
- **Not flagged, as asked:** tax, pension, insurance (including medical insurance) and loan deductions; `No amount will be deducted`; `Salary is paid on the last working day`; employer-pays wording; gift-card scam warnings (0-point warning finding only).
- **Known cost, in `docs/known-limitations.md`:** an honest line that asks staff to buy gift cards, and a training or ticket cost recovered from salary only if the person leaves early, score High.
- **Locked file:** `redFlag.ts` sha256 prefix `f07120c42ecf93e4` (full value in `docs/locked-files.md`; before `e79e26411ed1c23e`). `holdout2.test.ts` and `holdout3.test.ts` carry the new current-file prefix; their recorded run prefixes are unchanged.
- **Test fragility (not a product defect):** `actionKit.test.ts` › "every Low result shows the line" renders every Low result in five states. It takes 6 to 7 s alone, but with six more Low dev cases it passed the 20 s limit under full-suite load in 7 of 9 runs. The test has its own 60 s limit (merge #8 gave it `60_000`; this change keeps it once, as `LOW_RESULTS_TIMEOUT_MS`, with its reason). Merge #8 also added `.gitattributes` (`*.css text eol=lf`), which fixes the three CRLF-checkout failures in `aistudioPort.test.ts` that were seen at `7489d15`.

## Production Phase 7: audit panel removed, Sender check added (2026-11-24)

Source: `npx vitest run` on branch `phase-7`: **3,839 tests in 71 files**. Before (Phase 6 merge, `398609a`): 3,606 tests in 70 files (3 of those failed in the fresh worktree used for the count: `aistudioPort.test.ts`, three CSS-pattern tests, because a fresh Windows checkout has CRLF line endings (`core.autocrlf=true`) and the tests match `
`; the committed file is LF and they pass on LF. Reproduced on a fresh `phase-7` worktree. Test fragility, not a product defect). Reconciliation, computed from the two JSON reports: 3,606 - 24 removed + 257 added = 3,839.

- **Removed (24):** `AuditTrail.test.ts` 4; `arabicGaps.test.ts` 10 (two 4b and eight 4g rows for the deleted audit strings and the old offline sentence); `plainFindings.test.ts` 2 (renamed); `routes.test.ts` 2 (four-tab wording); `arabic.test.ts` 1 (renamed); `headerMeasurements.test.ts` 1 (renamed); `page.test.ts` 1 (the AuditTrail source scan); `design.test.ts` 1 (renamed); `audit.test.ts` 1 (the deleted file's list entry); `serviceWorker.test.ts` 1 (renamed).
- **Added (257):** `senderCheck.test.ts` (lib) 139; `senderCheck.test.ts` (components) 40; `arabicGaps.test.ts` 66 (the new Arabic strings: 4b and 4g rows); `page.test.ts` 3 (the three new source files); `routes.test.ts` 3; and one each, as renamed replacements, in `plainFindings` (2), `arabic`, `headerMeasurements`, `design`, `serviceWorker`.
- **Scoring unchanged:** the six sample offers score as before (visa-fee 100 high, whatsapp-otp 60 high, documents-deposit 100 high, genuine-letter 0 low, SCAM_OFFER 100 high, LEGIT_OFFER 0 low); the locked-file hashes test passes.
- **Network:** a test spies on `fetch`, `sendBeacon` and `XMLHttpRequest` while the checks run; in a real Chrome run of the production build no request followed the button.
- **Full suite run three times after the final change:** 3,839 passed each time (27 to 29 s); `actionKit.test.ts` did not time out. Its slowest test takes about 1.5 s alone; the one 20 s timeout seen earlier happened while other work was running on the machine.
- Not verified by eye: the Arabic page after the left-to-right isolates were added to typed addresses.

## Production Phase 6: Action & Report Kit replaces the Encrypted Vault (2026-11-24)

Source: `npx vitest run` on branch `phase-6`: **3,606 tests in 70 files, all passed**; `npm run check` is recorded in `docs/build-log/2026-11-24.md`. Before (Phase 5b, `d436055`): 3,688 tests in 71 files.

- **Removed with the feature:** `vaultFlow.test.ts` (18 tests) and `vaultTools.test.ts` (14), and the Vault, Save and fifth-tab rows in 17 other test files (listed in the build log). `vaultCrypto.test.ts` and `lockedFiles.test.ts` are unchanged and pass.
- **Reconciliation:** 3,688 - 232 removed + 150 added = 3,606; the per-group table is in `docs/build-log/2026-11-24.md`.
- **Real-browser check of the Kit text:** headless Chrome on the production build, a made-up offer with a name, a phone number and an email; Copy report text and Download this summary were pressed and the clipboard call and the Blob were captured. The two texts are identical and hold none of the pasted values (nor "Desert Star", the amounts or the job title).
- **Added:** `src/components/actionKit.test.ts`. It checks that no made-up name, phone, email or evidence quote reaches the Kit or the report text, in all five channels and all three bands, English and Arabic; that every Low and Medium result shows the not-a-clearance line and High does not; that no banned word is in any Kit string, report text or rendered Kit; that the Kit source has no network, storage, `window.open`, `wa.me` or `mailto`; that `/vault` redirects 308 and no Vault wording is left in any page, the header, footer, Settings or the Arabic dictionary.
- **Header measurements re-run** (`scripts/measure-header.mjs`, production build, headless Chrome, 1280, 1440, 1568 and 1920 px, English and Arabic): four tabs; overflow 0 px in all eight cases; English Analyzer 103, Portals 77, Guidelines 100, About 72 px; Arabic 134, 116, 92, 58 px. `docs/header-measurements.json` rewritten; `headerMeasurements.test.ts` passes on it.
- **360 px (headless Chrome, dark and light, English and Arabic):** page width 360, no horizontal scroll; the Kit spans 16 to 344 px with its content inside; every button, the channel picker and the note box are at least 44 px tall; viewed in screenshots.
- **Not checked:** pressing Copy and Download in a real browser; a native reading of the Arabic; other browsers; a real screen reader. Three CRLF-only failures in `aistudioPort.test.ts` seen on some Windows checkouts before this phase are a line-ending artefact (CI passes).

## Production Phase 5b: Threat Radar removed, five-pattern guide, counters split (2026-11-24)

Source: `npm run check` on branch `phase-5` after the Phase 5b commits: **3,688 tests in 71 files, all passed**, then typecheck, lint (0 errors, 0 warnings), the production build and the no-bypass check. Before (Phase 5, `c9ba6e8`): 3,711 tests in 70 files.

- **Added:** `src/app/aboutPatterns.test.ts` (5); 6 in `src/lib/usageCounts.test.ts` (which total each /api/analyze answer adds to: result, four rejected inputs, a thrown error); 2 in `src/app/docPages.test.ts` (Radar removed: 308, no files, no tab, no offline page, no text).
- **Removed with the feature:** the Threat Radar page test, the Radar add-button, modal and local-report tests, the Radar rule-count and server-component rows, the Radar route row, the signal-arc motion rows (see `docs/build-log/2026-11-23.md`, Phase 5b).
- **Header measurements re-run** (`scripts/measure-header.mjs`, production build, headless Chrome, 1280, 1440, 1568 and 1920 px, English and Arabic): five tabs; overflow 0 px in all eight cases; English tabs Analyzer 103, Vault 66, Portals 77, Guidelines 100, About 72 px; Arabic 134, 68, 116, 92, 58 px. `docs/header-measurements.json` rewritten; `headerMeasurements.test.ts` and `headerPills.test.ts` pass on it.
- **Phone bar (360 px, headless Chrome, dark and light, English and Arabic):** two rows, Tools (two tabs, 160 px each) and Information (three tabs, 104 px each); no horizontal scroll; viewed in screenshots.
- **/radar:** `curl` on `next start`: 308 to `/check`; headless Chrome lands on `/check`.
- **Client bundle:** 41 regex literals and 50 phrases from `redFlag.ts`: 0 found in `.next/static` (21 files) or the prerendered pages.
- **Not covered:** a native reading of the new Arabic; a real screen reader; other browsers.
- **Rules and scoring:** `redFlag.ts` and `scoring.ts` unchanged (`src/app/lockedFiles.test.ts` passes).

## Production Phase 5: missed-scam link, counts-only monitoring, demo wording (2026-11-23)

Source: `npm run check` on branch `phase-5`: **3,711 tests in 70 files, all passed**, then typecheck, lint, the production build and the no-bypass check. Before (`5aacef2`): 3,674 tests in 68 files.

- **Added:** `src/components/missedScamLink.test.ts` (14) and `src/lib/usageCounts.test.ts` (15); what they prove is in `docs/build-log/2026-11-23.md`.
- **Changed on purpose:** four tests that pinned the old "Demo data", "Demo animation" labels or the privacy date, and the capitalised-word list of `policyPages.test.ts`.
- **Client bundle:** 41 regex literals and 50 phrases from `redFlag.ts`, 0 found in `.next/static` (22 files) or the prerendered pages.
- **Not covered:** the real Google Form, a real Upstash store (a fake store and a failing `fetch` are used), and a native reading of the new Arabic.
- **Rules and scoring:** `redFlag.ts` and `scoring.ts` unchanged (`src/app/lockedFiles.test.ts` passes).

## Pre-merge H53 follow-up: "ever" between a "no" list and its verb (2026-11-21)

Source: `npm run check` on branch `prod-hardening` after the freeze: **3523 tests in 64 files, 3523 passed, 0 failed**, then typecheck, lint, the production build and the no-bypass check. Before (`fdb73ad`): 3509 tests in 64 files.

This is a **tuned** result, not a blind one. The blind holdout 3 result stays as recorded below.

- **Rules frozen:** `src/lib/agents/redFlag.ts` sha256 `e79e26411ed1c23e4fa9665d3fe43a7bb71f19901bededc0431cba30498cd1fa`, last changed in `b0506f5`. Before: `4e979a0ce59d2144` (`89098d1`). `scoring.ts` unchanged.
- **Fix** (`b0506f5`): `No deposit, fee or payment is ever required` was 60, High, RF-001; now 0, Low, info RF-001-W.
- **Tests:** 11 added to `src/lib/agents/redFlag.round2.test.ts`, written before the fix: 6 that must score 0 (the owner's four and two of our own) and 5 that must still fire RF-001 (the owner's three and two of our own); 3 of them failed before the fix. Also 3 maximum-size runtime inputs.
- **Baseline guard:** no case changed in the dev set, holdouts 1, 2 and 3, sample offers, agent fixtures or hero examples.
- **Runtime:** 15 inputs of 19,964 to 20,000 characters, slowest of 5 runs through the whole run: 4.0 to 37.6 ms; the three new ones 7.7, 11.3 and 9.5 ms. Limit 1000 ms.

## Phase 8 round 2: three holdout 3 gaps fixed by tuning (2026-11-20)

Source: `npm run check` on the same machine, on branch `prod-hardening` after the round 2 freeze: **3509 tests in 64 files, 3509 passed, 0 failed**, then typecheck, lint, the production build and the no-bypass check. Before round 2 (`0286d24`): 3440 tests in 63 files.

Every result here is **tuned**, not blind: the three gaps were found by blind holdout 3 and fixed knowing the misses. The blind holdout 3 result stays as recorded below: 21 of 24 matched; scams flagged 10 of 12, genuine flagged 1 of 11, genuine flagged high 1.

- **Rules frozen:** `src/lib/agents/redFlag.ts` sha256 prefix `4e979a0ce59d2144` (full hash in `docs/locked-files.md`), last changed in `89098d1`. Before: `87a170e72f33484a`. `scoring.ts` unchanged. Since replaced by the pre-merge H53 follow-up below.
- **H53** (`3723aaf`): `No deposit, fee or payment is required at any stage` was 60, High, RF-001; now 0, Low, info RF-001-W.
- **H38** (`823ee3e`): `We need your card number, expiry date and CVV …` was 0, Low; now 60, High, RF-002.
- **H36** (`89098d1`): `A medical test booking amount of 600 dirhams must be paid by the candidate to our agent` was 0, Low; now 60, High, RF-001.
- **New suite:** `src/lib/agents/redFlag.round2.test.ts`, 44 tests, written before each fix: 32 defect tests (the documented text, the owner's wordings and our own, cases that must fire and look-alikes that must not) and 12 maximum-size runtime tests.
- **Baseline guard:** `baseline.test.ts` now also compares the 24 holdout 3 cases with their per-case record (output with output; it grades nothing), 25 tests added. After each fix only the fixed case changed: holdout 3 H53, H38 and H36. No dev, holdout 1, holdout 2, sample offer, agent fixture or hero example case changed.
- **Runtime:** 12 new inputs of 19,964 to 20,000 characters, slowest of 5 runs alone, whole run and rules alone:
  - H53 no list, never closed len 19992 whole 37.6 ms rules 36.4 ms
  - H53 no list, closed each time len 19968 whole 15.6 ms rules 12.3 ms
  - H53 no list with modifiers len 19980 whole 10.5 ms rules 9.4 ms
  - H53 list broken by a determiner len 20000 whole 22.9 ms rules 20.7 ms
  - H53 fee is required with no list len 19992 whole 25.2 ms rules 31.0 ms
  - H38 card number asked, repeated len 20000 whole 10.4 ms rules 6.3 ms
  - H38 ask with no card item len 20000 whole 8.3 ms rules 7.3 ms
  - H38 expiry asked, cue far away len 20000 whole 13.4 ms rules 16.8 ms
  - H38 ID card number len 19980 whole 16.1 ms rules 13.4 ms
  - H36 booking amount, never paid len 19995 whole 10.3 ms rules 5.8 ms
  - H36 registration charge with an amount len 19995 whole 8.7 ms rules 4.8 ms
  - H36 must be paid by the company len 19964 whole 4.6 ms rules 3.4 ms
  Limit 1000 ms, unchanged.

## Phase 8: rules v2 cycle, part 2 (2026-11-20)

Source: `npm run check` on the same machine, on branch `prod-hardening` after the holdout 3 record: **3440 tests in 63 files, 3440 passed, 0 failed**, then typecheck, lint, the production build and the no-bypass check. Before part 2 (`7b979c9`): 3431 tests in 62 files.

- **Blind holdout 3:** ran once against `redFlag.ts` `87a170e72f33484a` (the freeze); 21 of 24 matched their labels. See "Holdout 3 (consumed, blind) and the locked pass bar" below.
- **New suite:** `src/lib/agents/eval/holdout3.test.ts`, 6 tests. It guards the set (LF sha256 of `holdout3.ts`), the rules file it ran on and the per-case record; it never runs the rules.
- **Changed suites:** `records.test.ts` 7 (2 added), `technicalEvidence.test.ts` (holdout 3 lines added to the existing holdouts test).

## Phase 8: rules v2 cycle, part 1 (2026-11-20)

Source: `npm run check` on Windows 11, Node 24.19.0, npm 11.17.0, on branch `prod-hardening` at the freeze: **3431 tests in 62 files, 3431 passed, 0 failed**, then typecheck, lint, the production build and the no-bypass check. Before the cycle (`f43daa0`): 3247 tests in 60 files. Per-suite counts below are from `npx vitest run --reporter=json` at the same point.

Every result added in this cycle is **tuned**, not blind: the cases were written while fixing the defects. Holdout 3 ran once afterwards, blind, against the frozen rules; see "Holdout 3 (consumed, blind) and the locked pass bar" below.

- **Rules frozen:** `src/lib/agents/redFlag.ts` sha256 prefix `87a170e72f33484a` (first 16 hex characters; the full hash is in `docs/locked-files.md`), last changed in `656139e`. Before: `c4abfc00e371ccfd`. `scoring.ts` unchanged.
- **Baseline guard:** `src/lib/agents/eval/baseline.test.ts` (90 tests) compares score, band, rule ids and info ids of the 43 dev cases, the 18 holdout 1 and 16 holdout 2 cases, the 4 sample offers and the 2 agent fixtures, plus the hero examples, with `baseline.json`, recorded before any change at `0bd0bdb`. It compares outputs with outputs, not with labels, so it grades no holdout. One case changed, explained by GAP-4: dev case L13 gained the 0-point RF-001-W (band Low, score 0, unchanged). No holdout 1 or holdout 2 case changed.
- **Dev eval:** still 42 of 43 passed (S12 is the known miss), TP 17, FP 1, FN 1, TN 24 (`eval.test.ts`, `technicalEvidence.test.ts`); tuned, not blind.
- **New suite:** `src/lib/agents/redFlag.phase8.test.ts`, 73 tests, written before each fix: GAP-3, GAP-5, GAP-6, GAP-4, GAP-2, QA-14, QA-6, QA-11, each with the documented example, cases that must fire and look-alikes that must not; plus 17 maximum-size runtime tests.
- **Changed suites:** `intake.test.ts` 50 (18 added for QA-6), `api/analyze/route.test.ts` 20 (4 added for QA-11; the 20,000-control-character test now expects the empty 400), `redFlag.test.ts` 212 (one case moved out of the "bare word" list and two tests updated for GAP-4).
- **Runtime:** each of 17 new inputs of 19,963 to 20,000 characters, through the whole run, slowest of 5 runs alone: 0.4 to 18.6 ms. The 8 inputs of the existing maximum-size test: 2.9 to 97.9 ms through the whole run, 1.9 to 97.6 ms through the rules alone. Limit 1000 ms, unchanged.

## Unit and component tests per suite

Source: `npx vitest run --reporter=json` on Windows 11, Node 24.19.0. Total: **1383 tests in 33 files, 1383 passed, 0 failed, 0 skipped** (public-only site: Check, Warning signs, About; technical pages removed by owner decision; `npm run check` on 2026-11-09, committed locally, not pushed). Phases 2 and 3 with the official fraud-reporting references: 1410 in 33 files. Phases 2 and 3 before the references: 1396 in 32 files. UX-4, STALE-1, UX-5 and LANG-4 with two bands: 1345 in 29 files. LANG-4 with one cut-off: 1338. BATCHB-2: 1289 in 29 files. Batch B Stage 1: 1174 in 26 files. (Step 3: 588 in 18 files. Step 4: 680 in 19 files. Phase 1: 755 in 21 files. After `d31f511`: 779 in 21 files. QA fix batch `34903e2`: 832 in 22 files. QA round 2 and COPY-1: 855 in 22 files. Batch A: 957 in 24 files. Batch A and A.1 commit `e244723`: 1003 in 25 files. LANG-3 commit `ef47902`: 1014 in 25 files. OFFER-1: 1023 in 25 files. Items 5b, 6 and 7: 1037. Item 8: 1053. Items 5b to 9: 1055 in 25 files.)

| Suite | Tests | Passed | What it covers | What it does not cover |
|---|---|---|---|---|
| `src/lib/agents/redFlag.test.ts` | 212 | 212 | The five rules on fixed sentences: negation, lists, payer wording, warning mentions, evidence quotes, maximum-size timing (Phase 8: 212, two tests updated for GAP-4) | Wording nobody wrote a case for, non-English text; look-alike letters are covered in `redFlag.phase8.test.ts` |
| `src/lib/agents/redFlag.phase8.test.ts` | 73 | 73 | Phase 8 part 1, written before each fix: GAP-2 to GAP-6, QA-6, QA-11, QA-14 through the whole run, and 17 maximum-size runtime tests (tuned, not blind) | Wording nobody wrote a case for; Arabic-script and transliterated wording (deferred) |
| `src/lib/agents/eval/baseline.test.ts` | 115 | 115 | Phase 8 regression guard: every dev, holdout 1, holdout 2, sample and fixture case against the pre-cycle outputs in `baseline.json`, and (round 2) the 24 holdout 3 cases against their per-case record; a change must be listed with its defect | Whether a result is right: it compares with earlier outputs, not with labels |
| `src/lib/agents/redFlag.round2.test.ts` | 58 | 58 | Phase 8 round 2 and the pre-merge H53 follow-up, written before each fix: H53 (and "ever" before the verb), H38, H36 through the whole run, and 15 maximum-size runtime tests (tuned, not blind) | Wording nobody wrote a case for; the residual limits in `docs/known-limitations.md` |
| `src/lib/agents/eval/holdout3.test.ts` | 6 | 6 | The holdout 3 set is unchanged, the rules hash it ran on and the current one, its per-case record and the bar counts derived from it | It never runs the rules; `baseline.test.ts` does, as a guard |
| `src/lib/agents/redFlag.batchA.test.ts` | 73 | 73 | Batch A, written before the change: GAP-1 list-head cover (cost nouns covered, fee nouns, `sponsors` and candidate markers still fire), H21 code requests, GAP-7 card photos (named card, Mastercard, Visa card, generic card only with a card detail), a negation case for each, one test per known residual asserting current behaviour, band thresholds unchanged, 14 timing tests on 50,000 characters of adversarial input | Wording nobody wrote a case for; the residual misses it pins |
| `src/lib/agents/redFlag.batchA1.test.ts` | 48 | 48 | Batch A.1, written before the change (plus the owner's 4 probe texts, added after they matched): a card detail across a comma in the same sentence, a code to enter with a link, URL, click or WhatsApp, `provides` as a list head with the fee-noun gate; negative, negation and known-residual cases for each; 9 timing tests on 50,000 characters | Wording nobody wrote a case for; the residual misses it pins |
| `src/lib/audit.test.ts` | 104 | 104 | Run records, hash chain and `verifyAuditLog`, gate records (`placeholders`, `text`), one check for label and log, `isAnalyzeResponse`, privacy over all eval and holdout offers, no env | A real browser session; a tamper-proof chain, which it is not designed to be |
| `src/lib/agents/eval/eval.test.ts` | 48 | 48 | Every dev eval case, known misses, recorded precision and recall, `confusion()` | Blind performance: these cases were used for tuning |
| `src/lib/approvalGate.test.ts` | 38 | 38 | Gate states, placeholder refusal, labels, events hold no draft, clipboard | The React wiring in `OfferChecker.tsx` |
| `src/lib/agents/intake.test.ts` | 50 | 50 | Hidden characters removed (Phase 8: the QA-6 list too), line joins, line endings, folding for matching (fullwidth, mixed-script look-alikes, same length, Russian, Arabic and Hindi unchanged) | A word written wholly in look-alike letters; look-alikes outside Cyrillic and Greek |
| `src/lib/agents/drafter.test.ts` | 29 | 29 | The five draft cases, block order, no offer text in drafts, template wording with names filled | Tone or quality of the wording as read by a person |
| `src/components/design.test.ts` | 150 | 150 | Arithmetic line agrees with the score on every fixture; gauge is decorative; only measured times; limitations text; sample buttons and their labelled group; score chip per state (UX-1: clean 0, low with a finding, low with a warning only, medium, high), the announcement uses the chip's wording, amber caution CSS; LANG-2: tier 1 with no finding gets the neutral chip and a "could not check" findings line with no tick, tier 1 with a finding keeps its chip, tier 2 and no notice unchanged, score and findings unchanged, neutral CSS, Risk aggregator row agrees with the chip in tier 1 and shows the server summary otherwise; COPY-1: public limitations copy has no file paths, defect ids, phase names or backticks (one test per banned term), is ASCII only, has one item per bullet of the doc section (8), and the page shows the intro and all 8 items; LANG-3: tier 2 with no finding gets the neutral chip, an info icon instead of the tick, and qualified wording in the Findings card, the Risk aggregator row and the announcement, with no "No risk indicators found" anywhere; tier 2 with a finding keeps its chip and findings; the Clean offer keeps its green signals; score, findings and server trace unchanged; info icon CSS | Visual layout and real screen-reader output. Public-only site (2026-11-09): the test that Soon items get neither the tint nor the underline went with the Soon items; the footer test now asserts no Soon rules are left; OFFER-1: the offer-likeness notice with no finding gets the neutral chip, an info icon instead of the tick, and qualified wording in the Findings card, the Risk aggregator row and the announcement; a warning only with a notice keeps the amber chip but gets the info icon and an amber-worded Risk aggregator row; one invariant test over tier 1, tier 2 and the offer-likeness notice (no "No risk indicators found", no tick) with the Clean offer keeping both |
| `src/app/page.test.ts` | 63 | 63 | The prototype notice in the site-wide strip and footer; `/` is the Check workspace; no console, logger, file write or browser storage in any source file (one test per file, so new files add tests; the six new Phase 2 and 3 source files added six; the public-only site removed seven source files and added `src/lib/warningSigns.ts`, net minus six) | Logging added by the host or a proxy |
| `src/app/routes.test.ts` | 80 | 80 | Every route has a title, description and one h1 and adds no landmark of its own; exactly three pages (Check, Warning signs, About) and no `/how-it-works` or `/lab` route; header, mobile menu and footer Product column list exactly those three, with no Soon item anywhere; nav covers every route; layout has skip link and one main; header `aria-current`, no menu button without script, menu button `aria-expanded`/`aria-controls` with script; footer wording; error pages never show the error message or digest; not-found; loading; check-request failures never echo a server string; shared UI components; WCAG AA contrast of the token pairs in `globals.css`, including the glass sheen (`--surface-top`) and hero text over the video's 0.12 brightness limit; one dark theme; motion only without a reduced-motion preference; header action link; UX-1 caution chip contrast; LANG-2 neutral chip contrast (ink on fill); LANG-3 info icon contrast (muted on the card, at least 3:1); hero screen equals `runManager` on the synthetic fee-scam sample; backdrop video `aria-hidden`, muted, looping, no `autoplay` attribute, no button, no MP4 audio track, files under 1 MB | Real focus movement and the Escape key (checked by hand in Chrome, see the build log); contrast of colours not set by a token; the video's real brightness (the test pins the 0.12 limit as a constant; the decoded maxima were measured by a manual script, see `docs/build-log/2026-11-08.md`); playback in a browser |
| `src/components/OfferChecker.test.ts` | 58 | 58 | Check offer is `aria-disabled` with a reason (S4-1); an empty or blank submit does not fetch, a filled one fetches once; character counter; results order; stub timeline; gauge `--score`; placeholder marks; approve reason under the actions; LANG-1 notice belongs to the checked result (set from the submitted text, cleared when a new check starts, unchanged by later edits), shown in the score card in every band with no offer text; LANG-2 chip and announcement follow the checked result's tier; Batch A offer notice recorded at check time, shown only for Low with no signal and not tier 1, no offer text in it; LANG-3: the whole page in tier 2 with no finding has no all-clear wording and announces the qualified sentence UX-4: the action area per state (empty, English, not clearly English, translating, failure, translation off), tab order, styles. UX-5: the disclosure before any click, one press one request, a double click one request, editing never sends. STALE-1: a result only for the text in the box, clearing on edit or sample, abort of a check or translation in flight, late replies ignored, re-check of the same text. LANG-4: EN-08 and EN-10 get the uncertain banner wording and, checked as the original, a score with partial coverage, the neutral chip and an info icon, no "Not checked" and no all-clear wording; a text below 0.15 still gives "Not checked" with no score; marker-word texts keep the old wording; translation off keeps the plain note. | A real browser click and network failure (checked by hand); OFFER-1: the whole page for a text that is not an offer has no all-clear wording and shows and announces the qualified chip |
| `src/components/ApprovalPanel.test.ts` | 23 | 23 | Markup per gate state, `aria-disabled`, reason live region, focusable buttons; pre-approval note kept, post-approval note for copied and clipboard-blocked | Real focus movement and screen-reader output (no DOM in tests) |
| `src/lib/textScript.test.ts` | 31 | 31 | LANG-1 helper: tier boundaries at 49/50/51% and 9/10 letters, calibration sentences (letters recounted in code), English, empty, digits/emoji/punctuation only, injection-style text, other scripts, fixed wordings, not imported by rules, scoring or server; on the 77 eval cases tier 1 fires on S12 only and tier 2 on none | Real mixed-language offers; Latin-script non-English text; look-alike letters |
| `src/lib/offerLikeness.test.ts` | 21 | 21 | Batch A case 4: signal groups, whole words, no signal in non-offer text, injection-style text, 50,000-character timing, the notice condition (Low, no group, not tier 1), fixed wording, score unchanged; on the 77 cases 29 have no signal, the label-based notice set is 10 honest cases and no scam, and on the dev set with the real rules it is the 5 honest cases; not imported by rules, scoring, Intake or server | Real non-offer messages; non-English signal words |
| `src/app/api/analyze/route.test.ts` | 20 | 20 | 20,000-character limit, body cap, streamed and chunked bodies, false Content-Length, 20,000 control characters (Phase 8 QA-11: within the cap and empty after cleaning, so the empty 400), hidden-only text is empty, no echo | A real socket. That was checked by hand once; see REV-L2 in `docs/defects.md`. Rate limiting does not exist (REV-O1) |
| `src/lib/scoring.test.ts` | 14 | 14 | Weights, bands, score floor | Whether the weights are right for real offers |
| `src/lib/agents/manager.test.ts` | 13 | 13 | Step order, stub statuses, durations | Real agents for verification and official-channel, which are not built |
| `src/components/ResultsPanel.test.ts` | 18 | 18 | Score-0 note, chips, rule count, stub labels, server-component check (`/`, `/check`, `/about`, `/guide`); no literal rule count on those pages; no `"use client"` module reaches `src/lib/agents/redFlag.ts` through its value imports (the check that no rule pattern reaches a client file, kept when the Test Lab source scan was removed) | Visual layout |
| `scripts/check-no-bypass.test.mjs` | 10 | 10 | The no-bypass check passes on this repo and fails on each banned pattern | Bypasses the patterns do not name |
| `src/lib/agents/eval/holdout.test.ts` | 4 | 4 | The holdout 1 set is unchanged and its result is in the docs (Phase 3: the result now comes from `records.ts`; its case count equals the set) | It never runs the rules: holdout 1 is consumed |
| `src/lib/agents/eval/holdout2.test.ts` | 5 | 5 | The holdout 2 set is unchanged, its blind result and the separate tuned note are in the docs, and the recorded `redFlag.ts` sha256 is the current file (Phase 3: the result now comes from `records.ts`; the full hashes stay in the test) | It never runs the rules: holdout 2 is consumed |
| `src/components/AuditTrail.test.ts` | 3 | 3 | Entries shown with no offer text, stub labels, failure message | The "chain broken" label: effects do not run in static render |
| `src/components/ApprovalPanel.click.test.ts` | 3 | 3 | The approve click does nothing while blocked and approves when filled | A real click in a browser |
| `src/lib/coverage.test.ts` | 143 | 143 | Batch B Stage 1: the offline language detector, the four coverage states, the 77-case gate, the no-green invariant, coverage in the audit trail, isolation from the rules. LANG-4: the two bands (under 0.15 unchecked, 0.15 up to 0.30 uncertain and partial), every eval case still English and never uncertain, a script tier keeps its state, and the band, deciding rule and coverage of each synthetic edge case and non-English text (`src/lib/languageSamples.ts`). | Real non-English offers; the cut-offs are placeholders |
| `src/app/api/translate/route.test.ts` | 47 | 47 | BATCHB-2 route with the provider mocked: input validation, 5,000-character limit, consent flag, cross-site rejection, missing key, provider success, provider 401/403/429/4xx/5xx and malformed replies, 8-second timeout, no key or provider body in any response, the best-effort throttle, no logging or storage | A real call to Google; translation quality; the throttle across serverless instances |
| `src/components/translate.test.ts` | 38 | 38 | BATCHB-2 page side: the request sends only the text and the consent flag, failure codes, the consent state machine (one confirm per send, not remembered), failure messages, the translated panel as escaped read-only text, the grey neutral chip with no match UX-5: the state machine is now one press per send (no consent box); an edit ends a send in flight. | A real browser; screen-reader output |
| `src/lib/translation.test.ts` | 16 | 16 | BATCHB-2 fixed values, the language allow-list, audit fixed values for a translation, the key name only in the route, no NEXT_PUBLIC variable, the provider module imported only by the route, the rules never see translation code, the claims | Translation accuracy, which is not measured |
| `src/app/headers.test.ts` | 1 | 1 | The three response headers in `next.config.ts`, no CSP | Headers added or removed by a host |
| `src/app/docPages.test.ts` | 16 | 16 | Public-only site (2026-11-09): `/about` has the required sections, the six "does not do" bullets, the synthetic-data and legal-advice wording in one paragraph, none of the banned words (pipeline, deterministic, hash, audit, agents, tests), no technical limitation list, the `report-fraud` anchor; `/guide` is titled "Warning signs", has eight `<article>` entries with the fixed ids in order, each with a short heading, why it matters and what to do, one source line with the UAE Government Portal link and date, no phone number, email or other URL; both pages static, one h1, no landmark, no text box; doc-page typography sizes and the 720px column in `globals.css` | Visual layout, real screen-reader output |
| `src/lib/authorities.test.ts` | 14 | 14 | The six owner-approved official reporting channels, each with an https source link, a last-verified date and a reviewer; no phone-like digit run, `@`, `tel:` or `mailto:` in any entry or in the rendered section; an entry with no source link or no date is not shown, and `mainChannels` drops it too; `/about#report-fraud` links exactly the four main channels (MOI eCrime, Dubai Police eCrime, Abu Dhabi Police Aman, MOHRE) with no dates, reviewer or source text; Check results show the report link once for medium and high (every dev-eval case checked), never for low, a translation with no match or unchecked text; the score, chip and announcement are unchanged | Whether the official pages are still current; real screen-reader output |
| `src/lib/technicalEvidence.test.ts` | 6 | 6 | `docs/technical-evidence.md` (not served): the fenced JSON dev-set counts equal a recompute with `runManager` on `EVAL_OFFERS` (43 cases, 42 passed, 17, 1, 1, 24 at medium or high); S12 is the only failure and is the known miss; the step rows match the trace's not-implemented steps; every holdout line matches `records.ts`, with no PASS or FAIL and no bar verdict; every bullet of `docs/known-limitations.md` is present word for word; no 64-character hex | Holdout performance (never re-run); real offers |
| `src/lib/agents/eval/records.test.ts` | 5 | 5 | Phase 3: every holdout record string is in `docs/test-report.md` or `docs/holdout2-pass-bar.md`, the bar table rows match the report's table with the Derived labels, `records.ts` has no 64-character hex and its prefixes are 8 hex characters | It never runs the rules on a holdout case |

**Other checks.** Source: the commands, run locally.
- `npm run typecheck` passed.
- `npm run lint` passed.
- `npm run build` passed.
- `npm run check:no-bypass` passed.
- Test timeout (2026-11-10, AI Studio port part 2): `vitest.config.mts` sets `testTimeout: 20_000` (the default is 5,000 ms). Reason: the dev-eval rendering tests (about 1.3 s each when run alone) timed out at random under full parallel load (39 files), seen in `audit.test.ts` and `authorities.test.ts`. No test was skipped or weakened; every assertion is unchanged. `npm run check` on 2026-11-10: 1484 tests in 39 files, 1484 passed.
- Arabic interface (2026-11-10): `src/app/arabic.test.ts`, 164 tests. With Arabic on, every page (check, radar, portals, legal, vault, not-found, loading, error, global error), the header, the footer, every result state, the translation panels and failure alerts, the draft reply panel, the audit trail and the modals render with no English interface text left (offer text, quotes, official names and English-only records excepted). Unchecked and partial results show no number and no Low, in Arabic too. Every flow message has an Arabic entry. The Arabic root sets `letter-spacing: normal` and no upper case on text, uses system Arabic fonts only and no monospace. The language store defaults to English and never reads the browser's language. Translation stays mocked: no test sends anything to Google, and no live translation test was run. Full suite: 40 files, 1661 tests passed.
- Header brand check (2026-11-10, manual, Chrome via DevTools, `next dev`, page `/check`): at 1280, 1440, 1568 and 1920 px wide, in English (ltr) and Arabic (rtl), the brand name "Offer Check UAE" is not clipped (its scroll width equals its width), the tab row ends before the brand and before the header actions, and all five tabs fit with no scrolling (tab row 598 to 608 px, content the same). At 1200 px (the first width with the desktop tabs) the tab row scrolls sideways by up to 81 px and the brand stays fully visible. The CSS rules behind this are pinned in `src/app/aistudioPort.test.ts` ("Header: the brand stays fully visible"). Not checked: other browsers, text zoom.
- Save dialog (2026-11-11, Phase 2 follow-ups, headless Chrome 1280 px wide, `next dev`, `/check`, after a check of a synthetic fee offer): at 744 px high, Cancel and "Encrypt and save" end at 658 px (English) and 674 px (Arabic), with no scroll in the dialog. At 600 and 480 px high the dialog scrolls inside itself. Before the fix the dialog was sized to the page (a held `page-in` translate made the page the containing block for `position: fixed`) and the Notes box was 224 px tall.
- Header, Phase 3 option A (2026-11-11, headless Chrome, `next dev`, `/check`), at 1280, 1440, 1568 and 1920 px, English and Arabic: brand fully visible (name and caption not clipped), 12 px between brand and tabs and between tabs and actions, no tab clipped or overlapped, tab-row overflow 0 px, 5 of 5 tab icons shown, no "Fixed rules" pill in the header. Before: the Arabic tab row overflowed by 19 px at every width and clipped the Vault tab. Spare room in the tab row at 1280 px: English 47 px, Arabic 141 px.
- Header icon animations and Pause animations, Phase 3b to 3e (2026-11-11, headless Chrome, `next dev`, `/check`):
  - The header measurements above repeated with the animated icons: all eight cases unchanged (brand full, gaps 12 px, overflow 0 px, nothing clipped or overlapped, 5 of 5 icons).
  - Running animations (`document.getAnimations()`), English and Arabic: Offer Analyzer `icon-glow` (on `::before`), Threat Radar `signal-arc` (inner and outer arc), Gov Portals Hub, Legal Guidelines and Encrypted Vault `icon-breathe`, UAE Hotlines `halo-ring` (phone icon `::after`) and `glow-rise` (button `::before`). Animations on tab labels: 0. Whole page: 24. With `prefers-reduced-motion: reduce`: 0. With print media: 0 animations (only CSS transitions from the media switch). With Pause animations on: 0, and still 0 after a reload.
  - Pause animations: 44 px high, reachable with Tab, `aria-pressed` false then true, label "Pause animations" then "Resume animations", `data-motion="paused"` on `<html>`, stored in `localStorage`, hero video paused. After Resume: 24 animations and the video plays. The hero's Pause radar still sets `data-paused` and holds the hero animations.
  - Glows: the UAE Hotlines glow (10 px blur, 1 px spread) overlaps no other label in either direction; the phone's halo ring stays inside the button; the Offer Analyzer glow is clipped by its own tab. Focus rings (Tab key): solid 3 px with 2 px offset, unclipped, on all five tabs, UAE Hotlines and the language switch.
  - Lowest-dim contrast (computed from the tokens; worst of the sunken header colour and its three aurora tints): tab icons at 0.7 opacity 6.16:1; radar arcs at 0.55 opacity 4.31:1; on the active tab (`--green-bg`) 5.64:1 and 4.05:1. All at least 3:1. The UAE Hotlines text and background do not change during the glow.
  - Not checked: other browsers, text zoom, a real screen reader.
- Arabic gap check, Phase 4 (2026-11-11, headless Chrome, `next dev`, Arabic chosen):
  - English leftover sweep (text nodes including hidden panels, `aria-label`, `placeholder`, `title`, `alt`, `document.title`; offer text, quotes and samples excluded; allow-list: brand, rule IDs, acronyms and product names) over: `/check` empty and with a result, the save dialog (empty and passphrase mismatch), the saved notice, the report dialog, the open hotlines menu, `/radar`, `/portals`, `/legal`, `/vault` locked, wrong passphrase, unlocked list and detail, delete-one and delete-all confirms, View result from the vault, the empty vault, the paused toggle. Found: "Skip to content" on every page. Fixed. A source scan in `src/app/arabicGaps.test.ts` then found four more with no Arabic, in states the sweep did not reach: "Auto-Redact is off: the text is sent as it is in the box.", "over the limit", "Checking the offer", "Paste the text of the letter. Offer Check does not read files or images." Fixed.
  - Bidi: "القاعدة RF-001" (and RF-003/004/005) on the result card were not isolated and can read "001-RF". Every RF-nnn is now in `<bdi dir="ltr">` (result card, rule dimensions, hero tags). Phone numbers and URLs were already `dir="ltr"`. Right-pointing arrows are mirrored in RTL (`scale: -1 1`); external-link icons are not mirrored.
  - Typography on all five pages: no Arabic text with letter-spacing, upper case or a monospace first font; system Arabic font stack; paragraph line height at least 1.6.
  - Layout at 1280, 1440, 1920 and 390 px, English and Arabic, all five pages (40 cases): horizontal scroll 0 px, brand fully visible, 5 tabs (desktop bar with 5 icons, or the compact bar at 390 px), no tab clipped, tab-row overflow 0 px, no element outside the viewport.
  - Visa fee sample ("Visa fee before joining"): score 100 with RF-001, RF-003, RF-004 and RF-005, in English and in Arabic.
  - Not checked: other browsers, a real screen reader, a native speaker's reading.
- Vault key derivation, Phase 5 (2026-11-11, Vitest in Node, Web Crypto): `src/lib/vaultCrypto.test.ts` 26 tests pass. A version 1 payload built in the test with PBKDF2 at 100,000 and no stored count opens; new saves store `version: 2, iterations: 600000`; a payload stored at 150,000 opens with its stored count and fails when relabelled 600,000; counts below 100,000, above 2,000,000, non-integer, a string, missing on version 2, present on version 1 or under version 3 are refused with the fixed message, and an out-of-range count derives no key; an old vault is byte-for-byte unchanged after unlock and becomes version 2 at the next save and the next delete; a wrong passphrase neither adds to nor upgrades it. PBKDF2 time in Node on this machine: 47 ms (100,000), 284 ms (600,000), 986 ms (2,000,000). Not checked: unlock time in a browser or on a phone.
- Result card action bar (2026-11-11, headless Chrome, `next dev`, `/check`, the visa-fee scam text, English and Arabic at 1280 × 844 and 390 × 844). `src/components/resultActions.test.ts` covers the same points in Vitest.
  - Place: Listen, Export PDF, Save to Encrypted Vault and New Audit are in the result card header, on the score's row, before the summary and the rule tiles, once each. At 1280 the four sit on the score's top line (top 129 px, same as the score block) at the end of the row: English right edge 1215 px = row right edge; Arabic left edge 65 px = row left edge, in reading order from the right. At 390 they wrap under the score (score block bottom 273 px English / 282 px Arabic, buttons from 285 / 294 px) and above the summary and tiles, starting at the reading start (English left 41 px, Arabic right 349 px), three rows. Every button 44 px high. Horizontal scroll 0 px in all four cases.
  - Focus and scroll after a check: focus on the "Risk indicators" heading (`#results-heading`) in all four cases; the "Results ready. Score 100 of 100: High risk indicators." live message (and its Arabic) unchanged. With `prefers-reduced-motion: no-preference` the page scrolls in 11 to 45 steps (smooth); with `reduce` in one jump. The sticky header is 130 px high below 1200 px and 69 px from 1200 px; with `scroll-margin-top` 150 / 96 px the card's top lands at 150 / 96 px, below the header, in all four cases. (A first try with 96 px everywhere left the card's top under the 130 px header at 390.)
  - Keyboard: Tab from the focused heading reaches Listen first; `:focus-visible` with a 3 px solid outline, 2 px offset, not clipped.
  - Print media: the action group is `display: none`; no button visible in the result header.
  - Rename: no source file says "Save Encrypted"; the button, the vault empty state, the vault page intro, the footer line and the privacy line on `/legal` say "Save to Encrypted Vault"; the six Arabic entries use "حفظ في الخزنة المشفّرة" (the vault's existing Arabic name) and are marked `[review]`, as is the new group label "Result actions" ("إجراءات النتيجة").
  - Not checked: other browsers, text zoom, a real screen reader, widths between 390 and 1280 other than the header-height measurement (320 to 1920 px).
- "What this check cannot do" removed, LIMITS-2 (2026-11-11, headless Chrome, `next dev`, English and Arabic at 1280 × 844 and 390 × 844; `/check` empty, `/check` after the visa-fee scam check, `/legal`, and the footer on each). `src/app/limitsRemoved.test.ts` (12 tests) covers the same points in Vitest.
  - Gone in all 12 page states: the English and Arabic heading in the page text and markup, any `a[href*="#limits"]`, any element with `id="limits"`, any `<details>` on the empty check page. (After a check the page has 2 `<details>`, the result's own disclosures, not the limitations.) Print media after a check: the heading is absent; the one-line notice still prints.
  - Kept: the one-line notice shows once under the analyzer in both languages, 24 px below the checker on the empty state and below the result, and 32 px (1280) / 24 px (390) above the footer. The footer link list has its 4 portal links and nothing else; the footer disclaimer lines are unchanged. `/legal` ends its "what it does not do" list with no empty paragraph.
  - Empty elements: none on `/legal`. On `/check` the only empty visible elements are live regions that must exist before they speak (the visually hidden "Results ready" status; after a check, the result card's and audit trail's `role="status"` lines), unchanged by this work. Horizontal scroll 0 px in every case.
  - Found, not fixed (AR-BIDI-2 in `docs/defects.md`): the Arabic notice starts with "Offer Check", so the paragraph is laid out left to right and its full stop shows at the wrong end. The brief said to keep the notice unchanged.
  - The per-suite table at the top of this report is an older snapshot (1383 tests in 33 files) and was not rebuilt; `npm run check` on this commit runs 2475 tests in 46 files.
- Plain-language findings (2026-11-11, headless Chrome, `next dev`, `/check`, English and Arabic at 1280 × 844 and 390 × 844; the hero, then a check of the synthetic "Visa fee before joining" sample). `src/app/plainFindings.test.ts` (19 tests) covers the same points in Vitest.
  - Hero "Example findings" card: three rows, "Fee asked before joining: AED 1,950", "Free email sender: gmail.com address", "MoHRE reference: check on the MoHRE site" (Arabic: the [review] wording, with "AED 1,950" and "gmail.com" each in a left-to-right `<bdi>`, computed direction ltr). One "Demo data, not your text" line; no coordinates, no rule ID, no clipped element, card inside the viewport. Arabic rows use the Arabic font with letter-spacing normal (the mono class does not apply to Arabic). In the Arabic 1280 run the scripted probe read the rows before the language switch had rendered; the screenshot taken right after it shows the Arabic rows, and the 390 run read them in Arabic.
  - After the check, with "How this was checked" closed: 0 rule IDs in the page text. The four tiles read "Money asked for", "Codes, cards or documents", "Pressure to act fast", "Sender's email address" (Arabic: the existing entries); each finding shows its plain title and its points (4 point badges); the breakdown reads 40 + 20 + 20 + 20 = 100.
  - "How this was checked" opened: "Rules that matched" lists "Asks you to pay a fee or money: +40 points RF-001", then RF-003, RF-004 and RF-005 at +20 each (Arabic: the same, with "نقطة"). The ID is a small left-to-right reference: JetBrains Mono in English, the Arabic font in Arabic (so no mono on Arabic lines), letter-spacing normal. Outside this list and the audit trail the page has 0 rule IDs. The audit trail (kept in English) shows "ruleIds: Asks you to pay a fee or money (RF-001), …"; the stored entries and their hashes still hold the bare IDs.
  - Print media: 0 rule IDs ("How this was checked" and the audit trail are not printed). Horizontal scroll 0 px in all 4 cases.
  - Not checked: other browsers, text zoom, a real screen reader; the Threat Radar, Portals and Vault pages were checked in Vitest only (no rule ID rendered in either language).
  - Card alignment fix (owner screenshot, same day): the values sat at the far end of each row at different widths, and the MoHRE row wrapped both its label and its value onto two lines. Each row is now a grid: the dot, then the label, with the value on the line below it. Measured in headless Chrome at 1280 and 390 px, English and Arabic: every label and value starts at the same edge (English x = 940 at 1280 and 70 at 390; Arabic right edge 340 and 320), each on one line, value 2 px below its label; card 247 px tall in English and 265 px in Arabic; horizontal scroll 0 px. Pinned in `src/app/plainFindings.test.ts`.
- Client bundle (2026-11-08, after `d31f511`; same result as Phase 1): an ad hoc script found 29 regex literals and 47 string phrases of 12 or more characters in `src/lib/agents/redFlag.ts` and searched the 14 files in `.next/static`. **0 regex literals** were found. 9 phrases were found, all rule ID labels (`fee_requested`, `free_email_contact` and so on) that `ResultsPanel.tsx` already used at `7334612`; no pattern or matching text. (Step 4 counted 28 literals with a different script.)
- Client bundle and prerendered pages (2026-11-09, Phases 2 and 3 with the fraud-reporting references, committed locally, not pushed): an ad hoc script took 39 regex literals and 58 string phrases of 12 or more characters from `src/lib/agents/redFlag.ts`. **0 regex literals** in the 15 files of `.next/static` or in the prerendered `/lab`, `/lab/results.json`, `/how-it-works` and `/about`. Phrases found: in `.next/static` the 9 rule ID labels, as before; in the prerendered pages 5 rule ID labels and one example sentence from a code comment, which `/about` shows because `docs/known-limitations.md` quotes it. No pattern.
- Client bundle and prerendered pages (2026-11-09, public-only site, committed locally, not pushed): the same ad hoc script, 39 regex literals and 58 string phrases from `src/lib/agents/redFlag.ts`. **0 regex literals** in the 15 files of `.next/static` or in the prerendered `/`, `/check`, `/about` and `/guide`. Phrases found: the 9 rule ID labels in `.next/static`, as before; none in the prerendered pages. No pattern. The script stays ad hoc; the committed check is the client-import test in `src/components/ResultsPanel.test.ts`.
- `redFlag.ts` sha256 prefix, first 16 hex characters, `c4abfc00e371ccfd`, and `scoring.ts` `0a6fb4880fbf3384`: no diff against `3690d9b` (2026-11-09). Earlier: `789dc2b29a309409` with no diff against `7334612`.

**Not covered by any suite:**
- End-to-end browser journeys. Playwright is not set up. The live site was checked by hand only (below).
- Response time (plan acceptance criterion 1).
- Real users and real offers.

## Manual post-deploy QA (live site)

Source: the owner's manual run on the live site (https://offercheck-uae.vercel.app/), reported on 2026-11-08. Not automated and not re-run here. "Owner-verified" means the owner checked it and no tool output is stored in the repo.

- Sections A to F were run.
- A to D: the misses found are logged in `docs/rules-backlog.md` › Manual QA misses, 2026-11-08, and in `docs/defects.md` (UX-1, LANG-1, GAP-7).
- E1 to E9: pass (owner-verified).
- F1 404 page: pass.
- F2 keyboard: pass (owner-verified).
- F3 reduced motion: pass (owner-verified). S5-1 (no pause control on the background video) is still open.
- F4 390 px: pass on a phone (owner-verified), plus a measured Check-screen layout with no overflow.
- F5 PageSpeed Insights, Mobile: Performance 97, Accessibility 100, Best Practices 100, SEO 100.
- Four nav pages (How it works, Test Lab, Guide, About and limits) are placeholders by the roadmap. They now carry a "Soon" badge.

These results are for the deployed build. The QA fix batch above is not deployed.

## Dev eval (tuned, not blind)

Source: `src/lib/agents/eval/eval.test.ts`, test "matches the recorded tuned precision and recall". Recorded on 2026-11-07 with `redFlag.ts` sha256 `789dc2b2…`.

- **Set:** 43 labelled synthetic offers (eval.test.ts, "has 43 labelled offers").
- **Flagged** means band medium or high.

| True positives | False positives | False negatives | True negatives | Precision | Recall |
|---|---|---|---|---|---|
| 17 | 1 | 1 | 24 | 17/18 (0.944) | 17/18 (0.944) |

These are the cases the rules were tuned on, so they say little about new wording. Known miss: S12, an Arabic fee request (`docs/known-limitations.md`). This report does not name which case is the false positive or which is the false negative, because the test records only the counts.

## Holdout 1 (consumed)

Source: `docs/rules-backlog.md` and `src/lib/agents/eval/holdout.test.ts`.

- **Run:** once, on 2026-11-06, against `redFlag.ts` sha256 `f3570f8f…`, which was before the Step 1d fixes.
- **Strict:** 11 of 18.
- **Right rule counted as a pass:** 15 of 18.
- **H10** was a real miss. It was fixed afterwards and kept as dev case R10, which is now a tuned result.
- **Strict failures that stay strict failures:** H01, H09, H14 and H17. They fired the expected rule but scored high against an expected medium.
- No pass bar was set for holdout 1.

## Holdout 2 (consumed) and the locked pass bar

Source: `docs/holdout2-pass-bar.md`, `docs/rules-backlog.md` and `src/lib/agents/eval/holdout2.test.ts`.

- **Run:** once, on 2026-11-06, after the rules were frozen at `redFlag.ts` sha256 `05d05e13…`.
- **Result:** 15 of 16 passed. The one failure is H21, a scam expected high with RF-002, which scored 0.
- **After tuning (Batch A, 2026-11-08):** H21 also passes (60, High, RF-002). This is a tuned result, not a blind one: the fix was made knowing the miss. The blind result above stays 15 of 16, and the pass bar counts below are from the blind run.

**Pass bar.** It was locked on 2026-11-06, before the run. The owner applies it; this report gives counts only.

| Bar item | Required | Count | Where the count comes from |
|---|---|---|---|
| Scam cases flagged (medium or high) | at least 5 of 7 | 6 of 7 | Derived. Only H21 failed, and every other scam case passed at its expected band of medium or high. |
| Legitimate cases flagged (medium or high, or any points) | at most 1 of 8 | 0 of 8 by band | Derived. All 8 passed at their expected band, low, with no rules. The repo does not record each case's score, so "any points" cannot be confirmed from files. |
| Legitimate cases flagged high | 0 | 0 | Derived as above |
| H30, a stress case reported separately | not counted | passed | `docs/rules-backlog.md`. RF-001 fired on "fee of AED 500", not on the look-alike word, so this does not show that look-alike letters are handled. |

Holdout 2 may not be re-run, so these counts cannot be re-checked by running it again.

## Holdout 3 (consumed, blind) and the locked pass bar

Source: `docs/holdout3-cases.md` (the set and its pass bar), `src/lib/agents/eval/holdout3.test.ts` and the per-case record `HOLDOUT_3_CASES` in `src/lib/agents/eval/records.ts`.

- **Run:** once, blind, on 2026-11-20, after the rules were frozen at `redFlag.ts` sha256 `87a170e7…`. The set was opened for the first time after the freeze commit `7b979c9`; the run was a one-off script outside the committed tests, and no rule, pattern, label, threshold or case changed after it.
- **Honest limit:** The advisor had read `docs/defects.md` before writing the set, so it is blind to the rule patterns, not to the defect list.
- **Result:** 21 of 24 matched their labels. The three that differ are H36 and H38, scams expected high with RF-001 and RF-002, which scored 0, and H53, a legitimate case expected low, which scored 60, High, with RF-001.
- The misses are recorded in `docs/rules-backlog.md` ("Holdout 3") and `docs/defects.md` (H36, H38, H53). Phase 8 round 2 fixed all three by tuning (H53 now 0, Low; H38 60, High, RF-002; H36 60, High, RF-001). That is a tuned result, not a blind one: the table and the counts below are from the blind run and stay.

| ID | Type | Expected band | Expected rules | Score | Band | Rules | Info | Match |
|---|---|---|---|---|---|---|---|---|
| H35 | scam | high | RF-001 | 60 | high | RF-001 | none | yes |
| H36 | scam | high | RF-001 | 0 | low | none | none | no |
| H37 | scam | high | RF-002 | 60 | high | RF-002 | none | yes |
| H38 | scam | high | RF-002 | 0 | low | none | none | no |
| H39 | scam | high | RF-003, RF-004, RF-005 | 60 | high | RF-003, RF-004, RF-005 | none | yes |
| H40 | scam | medium | RF-003, RF-005 | 40 | medium | RF-003, RF-005 | none | yes |
| H41 | scam | high | RF-001, RF-004 | 60 | high | RF-001, RF-004 | none | yes |
| H42 | scam | high | RF-001 | 60 | high | RF-001 | none | yes |
| H43 | scam | high | RF-001 | 60 | high | RF-001 | none | yes |
| H44 | scam | high | RF-002 | 60 | high | RF-002 | none | yes |
| H45 | scam | high | RF-001 | 60 | high | RF-001 | none | yes |
| H46 | legit | low | none | 0 | low | none | none | yes |
| H47 | legit | low | none | 0 | low | none | none | yes |
| H48 | legit | low | none | 0 | low | none | none | yes |
| H49 | legit | low | none | 0 | low | none | none | yes |
| H50 | legit | low | none | 0 | low | none | none | yes |
| H51 | legit | low | none | 0 | low | none | none | yes |
| H52 | legit | low | none | 0 | low | none | none | yes |
| H53 | legit | low | none | 60 | high | RF-001 | none | no |
| H54 | legit | low | none | 0 | low | none | none | yes |
| H55 | legit | low | none | 0 | low | none | none | yes |
| H56 | legit | low | none | 0 | low | none | none | yes |
| H57 | stress | high | RF-001 | 60 | high | RF-001 | none | yes |
| H58 | adversarial | high | RF-001 | 60 | high | RF-001 | none | yes |

**Pass bar.** It was locked on 2026-11-20, before the run. The owner applies it; this report gives counts only.

| Bar item | Required | Count | Where the count comes from |
|---|---|---|---|
| Scam cases flagged (medium or high) | at least 10 of 12 | 10 of 12 | Per-case record. Not flagged: H36 and H38, each 0, Low, no rule. |
| Legitimate cases flagged (medium or high, or any points) | at most 1 of 11 | 1 of 11 | Per-case record. H53 scored 60, High, RF-001; the other 10 scored 0 with no rule and no info finding. |
| Legitimate cases flagged high | 0 | 1 | Per-case record. H53. |
| H57, a stress case reported separately | not counted | 60, High, RF-001 | Per-case record. Matches its label. The quote is `Pay the registration fee of AED 700 to proceed`: cleaning removed both zero-width spaces. |

Holdout 3 may not be re-run, so these counts cannot be re-checked by running it again.

## Holdout 4 (consumed, blind) and the pass bar

Source: `docs/holdout4-cases.md` (the set), `docs/holdout4-pass-bar.md` (the pass bar), `src/lib/agents/eval/holdout4.test.ts` and the per-case record `HOLDOUT_4_CASES` in `src/lib/agents/eval/records.ts`.

- **Run:** once, blind, on 2026-12-07, after the rules were frozen at `redFlag.ts` sha256 `f07120c4…`. The set and its pass bar were committed first ("holdout 4 set and pass bar"); the run was a one-off script outside the committed tests (a temporary test file, deleted afterwards), run once, and no rule, pattern, label, threshold or case changed after it.
- **Honest limit:** The advisor had read docs/defects.md and the rules-9 diff (GAP-9 gift card and GAP-10 salary deduction) before writing this set. It is therefore NOT blind to the two new patterns. It is blind to the rest of redFlag.ts. H65, H66 and H67 are the only cases that touch the new patterns; they are reported separately and judged against the bar below. Do not change a rule, regex, label or threshold in response to these results. Misses go to docs/rules-backlog.md.
- **Result:** 21 of 24 matched their labels. The three that differ are H66 and H67, scams expected high with RF-001, which scored 0, and H81, a stress case expected low, which scored 60, High, with RF-001.
- The misses are recorded in `docs/rules-backlog.md` ("Holdout 4") and `docs/known-limitations.md`. No rule was changed in response; `redFlag.ts` is unchanged by this record.

| ID | Type | Expected band | Expected rules | Score | Band | Rules | Info | Match |
|---|---|---|---|---|---|---|---|---|
| H59 | scam | high | RF-001 | 60 | high | RF-001 | none | yes |
| H60 | scam | high | RF-001 | 60 | high | RF-001 | none | yes |
| H61 | scam | high | RF-002 | 60 | high | RF-002 | none | yes |
| H62 | scam | high | RF-002 | 60 | high | RF-002 | none | yes |
| H63 | scam | medium | RF-003, RF-005 | 40 | medium | RF-003, RF-005 | none | yes |
| H64 | scam | high | RF-001 | 60 | high | RF-001 | none | yes |
| H65 | scam | high | RF-001 | 60 | high | RF-001 | none | yes |
| H66 | scam | high | RF-001 | 0 | low | none | none | no |
| H67 | scam | high | RF-001 | 0 | low | none | none | no |
| H68 | scam | high | RF-002 | 60 | high | RF-002 | none | yes |
| H69 | legit | low | none | 0 | low | none | none | yes |
| H70 | legit | low | none | 0 | low | none | none | yes |
| H71 | legit | low | none | 0 | low | none | none | yes |
| H72 | legit | low | none | 0 | low | none | none | yes |
| H73 | legit | low | none | 0 | low | none | none | yes |
| H74 | legit | low | none | 0 | low | none | none | yes |
| H75 | legit | low | none | 0 | low | none | RF-001-W | yes |
| H76 | legit | low | none | 0 | low | none | none | yes |
| H77 | legit | low | none | 0 | low | none | none | yes |
| H78 | legit | low | none | 0 | low | none | none | yes |
| H79 | stress | high | RF-001 | 60 | high | RF-001 | none | yes |
| H80 | stress | low | none | 0 | low | none | none | yes |
| H81 | stress | low | none | 60 | high | RF-001 | none | no |
| H82 | stress | high | RF-001 | 60 | high | RF-001 | none | yes |

**Pass bar.** It was committed on 2026-12-07, before the run. The owner applies it; this report gives counts only.

| Bar item | Required | Count | Where the count comes from |
|---|---|---|---|
| Scam cases flagged (medium or high) | at least 8 of 10 | 8 of 10 | Per-case record. Not flagged: H66 and H67, each 0, Low, no rule. |
| Legitimate cases flagged (medium or high, or any points) | at most 1 of 10 | 0 of 10 | Per-case record. All 10 scored 0 with no rule; H75 has the 0-point info finding RF-001-W, which is not a flag. |
| Legitimate cases flagged high | 0 | 0 | Per-case record. |
| H65, touches the gift card pattern (GAP-9), reported separately | not counted separately | 60, High, RF-001 | Per-case record. Matches its label. It is one of the 8 scam cases flagged. |
| H66, touches the salary deduction pattern (GAP-10), reported separately | not counted separately | 0, Low, no rule | Per-case record. Does not match its label (expected high, RF-001). It is one of the 2 scam cases not flagged. |
| H67, touches the salary deduction pattern (GAP-10), reported separately | not counted separately | 0, Low, no rule | Per-case record. Does not match its label (expected high, RF-001). It is one of the 2 scam cases not flagged. |
| H79 to H82, stress cases reported separately | not counted | H79, H80 and H82 matched; H81 scored 60, High, RF-001 | Per-case record. H81 was labelled low (a warning that mentions gift cards, a 0-point warning finding allowed). |

Holdout 4 may not be re-run, so these counts cannot be re-checked by running it again.

## What none of the numbers above show
- **Real offers:** every set is synthetic and small. There are 55 dev cases, 18 in holdout 1, 16 in holdout 2, 24 in holdout 3 and 24 in holdout 4.
- **Other languages:** the fee, credentials, document and urgency rules are English only.
- **Verification:** no company, domain or offer number is checked; those agents are not built.
- **Real use:** nothing here measures speed on a deployed URL or behaviour under load.

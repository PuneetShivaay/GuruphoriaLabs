# GuruphoriaLabs | Codex lifecycle evidence

## Milestone 29

31 December 2026 IST · [Submission PDF](GuruphoriaLabs-Evidence.pdf) · [Release notes](../docs/release-1.1.md) · [Manual submission guide](../HACKATHON.md)

**Understand and plan.** The founder approved M28 and requested one public-safe PDF below 10 MB, updated documentation and a local review before PR #25. M28 was committed locally as `18fb6e6` including the history hover correction.

**Build and document.** Codex based on GPT-6 used the PDF skill, Git, Playwright, Chrome printing, Poppler and pypdf. The report includes the eight lifecycle stages, capabilities, verified production examples, sanitized session summaries and 94 Git entries through M28. Earlier model variants, per-message timestamps, effort and token totals remain unavailable. The founder reported attending on 23 December.

**Test and review.** Captured the homepage, batching and classroom views at the deployed PR #24 revision. The 34-page PDF is 875,799 bytes. Checked rendered page previews, layout bounds, stage headings, the last commit and 255 HTTPS annotations. Links were checked for protocol, not individually visited. The report excludes raw chats and sign-in data. Private archive copies remain ignored.

**Ship and automate.** The [M28 results](#milestone-28) cover the previous deployment. The founder approved publication in [PR #25](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/25). Wait for review, a green workflow and post-merge production verification before tagging v1.1.0. The founder submits manually. Match the uploaded PDF to the repository using SHA-256 `ECCC45E0642DA3A844CA34AD946E89085361528FBF714CDA12E17308A067F619`.

## Milestone 28

31 December 2026 IST · [PR #24](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/24) merged. GitHub main, the clean checkout used as the verification base and [Netlify production](https://guruphorialabs.netlify.app/) agreed on [0398e3e](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/0398e3ead1fcd671db9af8d6c50068ac05e6e77b).

**Understand and plan.** Verify the deployed two-lab experience with fresh guest profiles. Reuse the merged revision’s automation for regression coverage. Prioritize direct access, playback, progress and classroom isolation for the hackathon.

**Build and automate.** Extended the [release suite](../tests/release.spec.ts) with the ten published React lessons from the catalogue. The existing remote test configuration selects this suite and checks the expected revision. No application or deployment changes.

**Test and review.** Six production checks passed in 59.6 seconds across desktop and touch-emulated Chrome. Both profiles loaded the homepage and all 25 lesson routes directly and after refresh. All 15 JavaScript lessons reached their authored console output and saved locally. The React run restored step 5 after leaving Teacher Mode and recorded 10/10 React and 0/15 JavaScript completions in its isolated profile. Neither lesson loop recorded an uncaught page error.

[Main CI](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52904275810) passed 132 Chrome cases and failed two because the demo assertion expected one progress bar. Firefox was skipped. The local correction in `tests/catalogue.spec.ts` checks zero credit separately on each lab card. Both Chrome cases passed locally. All eight focused Firefox checks passed against the local production build, covering the demo and release suite on desktop and emulated mobile. No physical-device, memory profiling or manual accessibility audit was performed. Include the correction in PR #25 and require a green run there. Local pnpm check passed with 228 unit tests and a 515.47 kB entry bundle warning. Formatting and lint also passed for the subsequent selector change.

**Document and ship.** Updated the [release runbook](../docs/release-verification.md), README and [handoff](../HANDOFF.md). This verifies the deployed PR #24 merge only. M28 remains local for founder review. Hold PR #25 for M28–29 and repeat the revision check after the final merge.

## Milestone 27

31 December 2026 IST · Local integration on `feat/m25-react-classroom`. Founder approved M26, committed as `1b484ef` after M25 at `6ec3fe1`. Remote main was `3f61fe5` at the start of integration.

**Understand and plan.** Make React accessible alongside JavaScript, keep existing links usable and preserve guest progress. Reserve broad release checks for M28 and final submission packaging for M29.

**Build.** The [lab registry](../src/labs/registry.ts) enables React and keeps AI as an announcement. [React catalogue metadata](../src/labs/react/catalogue.ts) supplies ten lessons across five topics for the path, topic lists, lesson links and guest progress. The [discovery controls](../src/features/catalogue/ReactDiscovery.tsx) search both labs. [Routes](../src/App.tsx) load the React course on demand and redirect earlier lesson links with classroom or sharing parameters intact. The standalone effects inspector stays development-only. Added reciprocal lab links, compact lesson footers and a combined 25-lesson progress view.

**Test and review.** The first unit run flagged the old preview-only URL assertion. Updated the [curriculum contract](../src/labs/react/lesson/foundations.test.ts) for ten distinct public routes. The rerun passed all 228 tests across 23 files.

M27 pnpm check passed formatting, lint, type checking, 228 unit tests and the production build. Vite warned about the 515.14 kB main bundle. Seven of eight focused Chrome cases passed together. The mobile batching case timed out during page setup and passed alone in 4.5 seconds. Desktop and touch emulation covered search, navigation, paused resume, combined progress, old classroom URLs and unavailable routes. Full release and cross-browser checks remain for M28.

**Document, ship and automate.** Updated [README](../README.md) and [handoff](../HANDOFF.md). Existing CI discovers the new [integration case](../tests/catalogue.spec.ts). The founder approved M27 for publication with M25–26 in [PR #24](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/24). The revised React topic panel was checked at 360 and 1200 pixels with no horizontal overflow. Wait for founder review before merging or starting M28.

## Milestone 26

31 December 2026 IST · Local review on `feat/m25-react-classroom` after M25 commit `6ec3fe1`. Remote main remains at `3f61fe5`.

**Understand and plan.** Carry guest learning between visits on the same browser without accounts. Keep JavaScript links and existing data usable. Separate classroom demonstrations and unsubmitted answers from personal learning records. [Approved continuity and sharing requirements](../docs/react-lab.md).

**Build.** [Guest storage](../src/features/history/store.ts) uses independent revisions for the two labs, migrates earlier React versions in one transaction and falls back to memory on stale writes. [React history](../src/features/history/reactHistory.ts) tracks completion, replay settings, attempts, ratings, quizzes, bookmarks and versions. [Progress](../src/labs/react/lesson/ReactProgress.tsx) compares unfinished timestamps across labs. Backups with React data use format 2. A legacy format 1 restore preserves React data. Merge retains local preferences and drafts and recovers conflicting React code as named versions.

**Sharing.** [Practice previews](../src/labs/react/lesson/Practice.tsx) validate lesson identity and bounded replay metadata before offering manual Run in the existing worker. Files and URL fragments carry JSX and example settings with optional batching clicks. They exclude private notes, marks and scores. QR stops at 1,800 characters and links at 8,000. Longer examples use files. Anyone holding the link can read the code. Save as Mine creates a separate version.

**Test and review.** A failing legacy backup test exposed that format 2 could omit React data. Required matching format and content and added [conflict and validation cases](../src/features/history/reactHistory.test.ts). Local pnpm check passed formatting, lint, type checking, 228 tests in 23 files and the production build. Vite reported 506.51 kB for the main bundle against a 500 kB warning threshold.

**Browser checks.** The first sandboxed preview stalled. Retried with local server access. Two new [browser assertions](../tests/react-previews.spec.ts) initially matched multiple elements. Scoped them to the progress link and autosave message and reran them. The final full Chrome run passed 131 of 132 desktop and touch-emulated cases. The desktop batching replay timed out under three workers and passed alone in 5.9 seconds with the same timeout. Verified paused resume after backup, clear and merge, migrated versions, stale-tab protection, editable imported files, explicit saving, link field exclusions and rejection of tampered data. Windows could not launch the global Playwright Firefox installation due to a missing mozglue assembly. A fresh pinned Firefox copy under the ignored project cache passed all 24 CI release, platform, catalogue and curriculum cases. React preview interactions were covered in Chrome. No physical QR scan or public React deployment.

**Document, ship and automate.** [Review guide](../HANDOFF.md#where-we-stopped) covers local testing and recovery. The existing test commands discover the new cases. React remains development-only. M26 is uncommitted for founder review. No push, PR or deployment. Keep M25–27 together.

## Milestone 25

31 December 2026 IST · Local review on `feat/m25-react-classroom` from [PR #23](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/23) merge `3f61fe5`. Last verified release tag v1.0.0.

**Understand and plan.** Extend the shared classroom to the ten React lessons. Preserve the learner’s code, playback position and progress. Demonstrate effects, batching and other examples without executing learner JavaScript in the page.

**Build.** The [classroom](../src/labs/react/lesson/ReactClassroom.tsx) uses the shared teacher session and keyboard controls with independent runs, prepared examples, bilingual prompts, phase checkpoints, selective reveals, comparisons, live edits and temporary sequences. Presentation and recording support 100–200% scaling and hiding controls. [Sharing](../src/labs/react/lesson/ClassShare.tsx) renders QR codes locally with pinned qrcode.react 4.2.0. Edited source is opt-in for URLs. Imported or shared edits wait for Run. The teacher file is independent of guest storage.

**Test and review.** Local pnpm check passed 226 tests across 22 files. [Material tests](../src/labs/react/lesson/classMaterials.test.ts) validate 30 checkpoints and portable identities, invalid versions, extra fields and oversized or mismatched examples. All 48 selected React preview, worker and JavaScript teacher Chrome cases passed on desktop and emulated mobile. [Browser tests](../tests/react-previews.spec.ts) verified paused learner restoration, edit masking, sequence switching, comparison, shortcut opt-out, QR rendering, classroom links, file round-trip, invalid data rejection and language switching. Inspected 360 and 1440 pixel layouts. The 1920×1080 browser rehearsal with recording controls hidden at 125% revealed cropped code. Widened the board and enabled classroom-only wrapping. Rechecked the example with a 492 pixel editor viewport and matching content width. All six focused classroom browser cases passed again after the layout change. No native OBS capture, physical QR scan, Firefox or full platform browser run.

**Document, ship and automate.** Updated [handoff](../HANDOFF.md), [classroom guide](../docs/react-jsx-engine.md#m25-classroom), architecture and roadmap. Existing suites discover the new tests. React remains development-only. Founder approved M25. Committed locally as `6ec3fe1` for the M25–27 group.

## Milestone 24

31 December 2026 IST · Local review on `feat/m20-react-foundations`. Founder approved M23, committed locally as `f776a49`. The founder approved local M24 changes and requested one combined review.

**Understand and plan.** Keep manual execution the default. Separate optional automatic execution from playback. Compare equivalent interactions, recover edits and save versions without changing JavaScript guest profiles.

**Build.** [Shared tools](../src/labs/react/lesson/ExperimentTools.tsx) support a 600 ms debounce, paused restarts, side-by-side source and final results, source diagnostics and last-good recovery. The [version library](../src/labs/react/lesson/ExperimentLibrary.tsx) uses a new table in the [same Dexie database](../src/features/history/database.ts). Versioned, bounded data is validated before use. Every explicit save creates a separate record with name, note, time and replay settings. The controlled worker reruns loaded code.

**Test and review.** Local pnpm check passed with 224 tests across 21 files. The first combined React preview, worker and JavaScript history Chrome run passed 45/46. The desktop blocked-storage case exposed an empty list without a warning. Added explicit database opening and a disabled save control when unavailable. All eight [focused desktop and emulated mobile checks](../tests/react-previews.spec.ts) passed on rerun. Verified retained guest data during upgrade, two-click original and edited results of 6 and 12, search, load, deletion, independent saves, invalidation, recovery and paused automatic execution. Inspected the comparison and save form at 360 and 1440 CSS pixels. No full platform browser sweep, physical phone or Firefox run.

**Document, ship and automate.** Updated [review steps](../HANDOFF.md), architecture, [model limits](../docs/react-jsx-engine.md#m24-experiment-workflow) and roadmap. Existing test discovery covers the new checks. Explicit versions are local to the browser origin and example. Durable draft autosave and cross-lab backup are M26 work. The founder authorized publication of M20–24 in [PR #23](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/23). PR #23 merged at `3f61fe5`. Production deployment was not checked during M25.

## Milestone 23

31 December 2026 IST · Local review on `feat/m20-react-foundations` after M22 approval and local commit `0cfd793`. The founder approved grouping M20–24 in the next PR.

**Understand and plan.** Separate guided completion, first attempts, latest results and self-reported confidence. Keep all modules accessible regardless of score. Use the [approved review scope](../docs/react-lab.md#4-learn-predict-and-experiment).

**Build.** The [prediction definitions](../src/labs/react/lesson/predictions.ts) and batching exercise supply 30 stable IDs across single, multiple, ordered, typed and boolean answers. The shared grader compares selections. Retry hides results and replay follows the recorded trace. Each of [five assessments](../src/labs/react/lesson/assessments.ts) has two concept, two prediction and one debugging question. [Proficiency](../src/labs/react/lesson/ReviewPanel.tsx) separates first and latest scores, ten interview self-ratings and the recommended 4/5 threshold from completion.

**Test and review.** Local pnpm check passed with 222 tests across 20 files, including [assessment and prediction checks](../src/labs/react/lesson/review.test.ts). All 28 React Chrome cases passed on desktop and emulated mobile. The [browser tests](../tests/react-previews.spec.ts) include a 0/5 to 5/5 retake, a missed ordering question followed by replay and correction, and switching lessons without losing scores. Manual inspection at 1440 and 360 CSS pixels exposed narrow answer buttons despite no page overflow. Adjusted button width, inspected again and added a layout assertion. All six targeted desktop and mobile cases passed again. No physical phone, Firefox or full cross-lab browser run for M23.

**Document, ship and automate.** Updated [handoff](../HANDOFF.md), [engine notes](../docs/react-jsx-engine.md#m23-review-and-proficiency), architecture and roadmap. Scores are in memory for this development preview. No M23 commit, push, deployment or PR. Wait for review before M24.

## Milestone 22

31 December 2026 IST · Local review on `feat/m20-react-foundations` after M21 approval and local commit `58f94b5`. No publication requested.

**Understand and plan.** Complete the fifth module. Use the existing virtual effects engine and a common trace for playback, experiments and prediction feedback. Support sequential learning and direct topic access.

**Build.** [Dependencies and Cleanup](../src/labs/react/lesson/effectLessons.ts) include six authored examples with English and Hinglish guidance, teacher prompts and interview answers. The [diagram](../src/labs/react/lesson/EffectDiagram.tsx) separates the committed screen from the simulated title and active interval IDs. Cleanup compares timer replacement, stable dependencies and leaked timers. The topic menu recommends the previous lesson and links to JavaScript references.

**Test and review.** Local pnpm check passed formatting, lint, strict types, 219 tests across 19 files and the production build. All 22 [React preview](../tests/react-previews.spec.ts) and worker Chrome cases passed in one run on desktop and emulated mobile. This included following all ten lessons, jumping to lesson 3, checking prerequisite and JS link targets, verifying the virtual title through rewind, switching to Hinglish and observing two leaked timers. Inspected the Cleanup mistake at 1440 and 360 CSS pixels without page overflow. The [curriculum tests](../src/labs/react/lesson/foundations.test.ts) cover authored results, bilingual copy presence, navigation and resource order. No physical device, Firefox or full cross-lab browser suite in this milestone.

**Document, ship and automate.** Updated [handoff](../HANDOFF.md), [engine guidance](../docs/react-jsx-engine.md#m22-effects-lessons), README, architecture and roadmap. The new cases use existing test discovery. All ten lessons are development previews. No M22 commit, push, PR or release.

## Milestone 21

31 December 2026 IST · Local review on `feat/m20-react-foundations`. Founder approved M20, committed locally as `f9ca074`, and requested larger PRs.

**Understand and plan.** Extend the learning path through lesson 8. Use the existing worker and branded workspace. Keep general executable JavaScript outside the simulator.

**Build.** Added a mixed queue to batching, a [bounded shopping cart](../src/labs/react/engine/cart.ts), child render and memo counts and a [linked temperature exercise](../src/labs/react/lesson/TemperatureInputs.tsx). The [lessons](../src/labs/react/lesson/advancedLessons.ts) include three examples each, teacher prompts and interview answers. Cart experiments accept quantity changes only. Temperature inputs demonstrate synchronized state separately from the recorded playback.

**Test and review.** Local pnpm check passed with 215 tests in 19 files. The first React Chrome run passed 16/18. The worker client omitted the cart flag, disabling the cart timeline on both devices. After forwarding the option, all 18 React preview and worker cases passed on desktop and emulated mobile with one worker. [Browser coverage](../tests/react-previews.spec.ts) includes Mixed, mutation repair, memo reuse and bidirectional temperature edits. No full cross-lab browser run or physical device test for M21.

**Document, ship and automate.** Updated [handoff](../HANDOFF.md), roadmap, README, [engine limits](../docs/react-jsx-engine.md#m21-state-and-communication) and architecture. Existing suites discover the additional cases. React stays development-only. No push, PR or release.

## Milestone 20

30 December 2026 IST · Local review on `feat/m20-react-foundations` from [PR #22](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/22) merge `70c5194`.

**Understand and plan.** Follow the [approved curriculum](../docs/react-lab.md) from JSX through props, persistent state and event snapshots. Reuse the approved three-column visual workspace and Guruphoria theme. Let beginners inspect each change before moving to batching.

**Build.** The [four lessons](../src/labs/react/lesson/foundations.ts) provide twelve examples with predictions, guided playback, practice, fixes, teacher prompts, interview answers and editable experiments. The [diagram](../src/labs/react/lesson/RenderDiagram.tsx) reads scalar props, locals and state from the controlled worker. Each frame uses only the trace through that step. The shared preview tracks guided completions in memory and leaves JavaScript history untouched.

**Test and review.** Final pnpm check passed formatting, lint, strict types, 209 unit tests across 18 files and production build. A manual Chrome check confirmed one click paused at step 7 of 12 with Local 0 / State 1 and no horizontal overflow at 360 and 1440 pixels. The [lesson tests](../src/labs/react/lesson/foundations.test.ts) compare all twelve expected outputs against the interpreter. Inspected the props preview at 1440 and 360 CSS pixels and reduced mobile arrow size. The first [browser suite](../tests/react-previews.spec.ts) passed 93/98 while a concurrent build replaced the preview files. Two revision assertions, a reload and two props navigation checks failed. Updated the props test to wait for the target heading and use its Next button. Against the completed build, 95/98 Chrome cases passed including all four new desktop and emulated mobile cases. Both existing batching cases and one teacher case timed out. All three passed in a single-worker rerun (11.8 seconds). No physical device or Firefox run.

**Document, ship and automate.** Updated [engine notes](../docs/react-jsx-engine.md#m20-foundation-lessons), README, architecture, roadmap and [review steps](../HANDOFF.md). Existing test commands discover the added cases. Development routes only. No publication, release or learner trial in this step.

## Milestone 19

30 December 2026 IST · Local review on `feat/m19-react-effects` after [PR #21](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/21) merged at `aea7cb3`.

**Understand and plan.** The founder requested effects and cleanup within the approved architecture. Compare stable and changing dependencies, captured values, positional identity, removal, memo skips and optional development effect replay. Reserve full lessons 9 and 10 for M22.

**Build.** The [restricted syntax](../src/labs/react/engine/effectSyntax.ts) and [per-run runtime](../src/labs/react/engine/effects.ts) produce dependency and resource snapshots after commits. The [local inspector](../src/labs/react/lesson/EffectsPreview.tsx) follows mount, unrelated parent work, changed count and unmount. Titles and interval handles are virtual. Strict Mode demonstrates only the mount effect replay. No learner callback reaches a native timer, React or the DOM.

**Test and review.** Local pnpm check passed formatting, lint, strict types, 203 unit tests across 17 files and production build. [18 new cases](../src/labs/react/engine/effects.test.ts) cover ordering, resource leaks, identity, memo, replay and rejected operations. The [trusted React comparison](../tests/react-worker.spec.ts) matched setup 0 → cleanup 0 → setup 1 → cleanup 1 → setup 2 → cleanup 2. Inspected Chrome at 1280 and 360 CSS pixels. The first full run exposed two stale slider failures after switching settings. Resetting the range input on length changes fixed four consecutive reproductions. The next full run passed 93/94 with one desktop title assertion reading the page before navigation settled. After waiting for the loaded title, all 12 [React preview](../tests/react-previews.spec.ts) and worker cases passed on desktop and emulated mobile. The final pre-push run passed all 94 Chrome cases with three workers. No Firefox or physical device run.

**Document, ship and automate.** Updated the [review guide](../docs/react-jsx-engine.md#m19-effects-and-cleanup), architecture, roadmap, README and [handoff](../HANDOFF.md). Existing test discovery runs the new cases. Production excludes the development preview. Founder approved publication for [PR #22](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/22). PR #22 merged at `70c5194`.

## Milestone 18

30 December 2026 IST · Local review on `feat/m18-react-batching` from [PR #20](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/20) merge `84f61ba`.

**Understand and plan.** The founder approved a single interactive React lesson using the shared workspace and batching mockup. Teach why three calls can yield 1 or 3 and when a rendered value becomes visible. Keep React informational in production.

**Build.** The development-only [lesson](../src/labs/react/lesson/BatchingLesson.tsx) sends controlled examples and ordered clicks to the M17 worker. The [trace projection](../src/labs/react/lesson/batching.ts) and [diagram](../src/labs/react/lesson/BatchDiagram.tsx) separate the event snapshot, queue, intermediate values, latest render and committed text. Learn uses playback and highlighted JSX. Predict hides the trace before an answer and on retry. Experiment supports editable counter code, presets, explicit Run and diagnostics. Session state is temporary and isolated from JavaScript history.

**Test and review.** Local pnpm check passed formatting, lint, strict types, 185 tests across 16 files and production build. [Five projection tests](../src/labs/react/lesson/batching.test.ts) cover update strategies, repeat clicks, unchanged state and unsupported templates. [Eight browser cases](../tests/react-previews.spec.ts) passed across Chrome desktop and emulated mobile, including the production route boundary. Captured the queue at 1440 and 360 CSS pixels. Three replacement calls yielded 1, three functional increments yielded 3, a second functional click reached 6, and four edited increments of 2 reached 8. The full four-worker run passed 91 of 92 cases. A desktop JavaScript prediction case timed out during page setup. All four prediction cases passed on a serial rerun without code changes. No Firefox, physical device or classroom walkthrough was performed.

**Document, ship and automate.** Updated [review instructions](../docs/react-jsx-engine.md#m18-batching-preview), [roadmap](../ROADMAP.md) and [handoff](../HANDOFF.md). Playwright starts an isolated development server for preview tests and checks the regular build separately. No dependency, cloud service or database changes. Founder approved publication for [PR #21](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/21). Merged at `aea7cb3`.

## JavaScript Event Loop pilot

30 December 2026 IST · Local review on `feat/shared-visual-workspace`, following the shared layout on this branch.

**Understand and plan.** The founder requested the approved animated Event Loop mockup before M18. Use the actual JavaScript trace to show why a queued timer waits for the current script and pending microtasks.

**Build.** [EventLoopView](../src/labs/javascript/lesson/EventLoopView.tsx) connects timer registration, queue transfers, dispatch and logging to animated SVG paths. Existing stack, queues and console remain readable with reduced motion. The two example buttons reuse the existing lesson selection and drafts. Experiment presets adjust the timer in recognized examples and disappear for custom edits. Execution stays in the controlled simulator. The annotated timeline represents teaching steps and virtual time, not elapsed browser time.

**Test and review.** Local pnpm check passed formatting, lint, strict types, 180 unit tests and production build. All 84 desktop and emulated mobile Chrome cases passed. Screenshot inspection at 1440 and 360 CSS pixels caught overlapping Web APIs and Promise cards. Fixed selector precedence, checked both captures again and added a geometry assertion. Repeated pnpm check and all 14 [Event Loop browser cases](../tests/event-loop.spec.ts) successfully after that fix. Coverage includes queue order, rewind, masking, 500 ms virtual time, reduced motion and preserving edits. Firefox and physical devices were not tested.

**Document, ship and automate.** Updated [handoff](../HANDOFF.md) and [roadmap](../ROADMAP.md). Existing Playwright discovery includes the new tests. The founder approved both changes for [PR #20](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/20). Merged at `84f61ba`. Deployment was not checked during M18.

## Shared visual workspace

30 December 2026 IST · [PR #19](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/19) merged at `91325cc`. Local review branch `feat/shared-visual-workspace`.

**Understand and plan.** The founder asked to keep the product simple. Use the two approved mockups and [shared acceptance criteria](../ROADMAP.md#shared-acceptance-criteria). Reuse M15 controls and the real JavaScript trace. Keep animated Event Loop diagrams and React lesson 5 for later review.

**Build.** The [workspace](../src/features/learning/VisualWorkspace.tsx) accepts lesson links, progress, visualization, controls, guidance and code. The [JavaScript lesson](../src/labs/javascript/lesson/Lesson.tsx) retains prediction masking, execution, local progress and isolated teaching and preview flows. Secondary actions follow the workspace. No new dependencies or cloud storage.

**Test and review.** Local pnpm check passed formatting, lint, strict types, 180 tests and production build. Scoped global navigation styles after a clipped sidebar appeared. The first Chrome suite had 18 failures from duplicate step labels. Kept one numeric counter and reran all 80 cases successfully, including [path navigation, rewind and masking](../tests/visual-workspace.spec.ts). Checked 1440, 1150, 820 and 360 CSS pixels. A sticky mobile bar obscured queues, so moved playback above the diagram on small screens. Verified non-overlap at 360px and reran all 40 emulated mobile cases successfully. No Firefox or physical device run.

**Document, ship and automate.** Updated [handoff](../HANDOFF.md) and merge status. Existing Playwright discovery includes the new cases. Local review passed. Included with the Event Loop pilot in [PR #20](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/20).

## Milestone 17

30 December 2026 IST · GitHub confirmed [PR #18](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/18) merged at `da6b65e`. Local branch `feat/m17-react-rendering-state`.

**Understand and Plan.** A learner needs to see why three queued increments can produce different totals. Reviewed [Algo Lab’s Big-O lesson](https://byte-sized-algorithms.vercel.app/#/big-o/1) and advanced from two to four inputs. Its worked comparison changes one variable at a time. Keep the existing approved batching comparison and branding. No reference assets or UI were imported.

**Build.** Extended the [compiler](../src/labs/react/engine/compile.ts) and [interpreter](../src/labs/react/engine/interpret.ts) with scalar state slots, positional identity, per-render snapshots, ordered queues, functional updates and commit traces. Bound replay to 100 interactions and 500,000 cumulative trace characters alongside existing limits. Existing single-click requests still work.

**Test and Review.** Local pnpm check passed formatting, lint, strict types, 180 tests across 15 files and production build. [18 state cases](../src/labs/react/engine/state.test.ts) include mixed updates, no-op batches, siblings, remounts, branching and invalid histories. The [worker comparison](../tests/react-worker.spec.ts) matched [fixed React fixtures](../tests/trusted-counter.ts) after each of two clicks. Replacement values were 0 → 1 → 2 and functional values 0 → 3 → 6. The comparison covers visible counter results, not React internals. Both isolated Chrome runs and all 78 cases in the full desktop and emulated mobile suite passed. No Firefox or physical devices tested.

**Document, Ship and Automate.** Updated the [engine guide](../docs/react-jsx-engine.md#m17-state-and-rendering), [effort reassessment](../ROADMAP.md#effort-and-review-policy), architecture, README and [handoff](../HANDOFF.md). New tests run under existing discovery. No public React route, production UI changes or data migration. The founder approved M17 for [PR #19](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/19). Merged at `91325cc`.

**Visual framework review · 30 December 2026 IST.** The founder reviewed and approved two standalone mockups. The JavaScript example compared timer-only execution with a Promise, and the React example compared replacement and functional state updates. Local Chrome checks exercised switching examples, prediction and experiment controls and checked page width at 390 CSS pixels. These were scripted walkthroughs with sample progress. They do not establish production integration or mobile device coverage. The [roadmap](../ROADMAP.md#visual-learning-framework) records the shared controls, browser-local storage, JavaScript pilot and React follow-up. Private previews remain outside the repository.

## Milestone 16

30 December 2026 IST · [PR #17](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/17) merged at `9fe57d3`. Review branch `feat/m16-controlled-jsx`.

**Understand and Plan.** Learners need editable JSX with useful rejection locations. Keep arbitrary source out of native execution and avoid loading React simulation resources for JavaScript learners. Chose Babel JSX parsing with typed nodes over extending the JavaScript interpreter. See [scope and limits](../docs/react-jsx-engine.md).

**Build.** Added [syntax validation](../src/labs/react/engine/compile.ts), [bounded interpretation](../src/labs/react/engine/interpret.ts) and [cancellable worker access](../src/labs/react/engine/client.ts). Components, props, children and simple click expressions produce preview data. No state engine, public route, UI change or guest storage migration. Initial sandbox installation selected a different pnpm store. Reused the existing cached store and verified offline frozen installation.

**Test and Review.** Removed an unused import found on the first type check. Final pnpm check passed formatting, lint, strict types, 162 tests across 14 files and production build. The 31 new unit cases cover [interpretation and limits](../src/labs/react/engine/interpret.test.ts) and [client recovery](../src/labs/react/engine/client.test.ts). The [browser harness](../tests/react-worker.spec.ts) exercised real worker cancellation, unsupported code and a successful subsequent click. Standalone round trips measured 41.1 ms desktop and 35.7 ms emulated mobile including worker startup and processing. These are individual local samples.

All 78 Chrome desktop and emulated mobile cases passed with four workers, including all 15 JavaScript deep links. Production entry JS remained 498,013 bytes. No worker or JSX parser chunk shipped. Firefox, physical devices and real React comparisons were not run at this checkpoint.

**Document, Ship and Automate.** Updated architecture, roadmap, README and [handoff](../HANDOFF.md). New tests use existing Vitest and Playwright discovery. The founder approved local verification and requested PR review. Check GitHub Actions before merging. No M16 release tag is due.

## Milestone 15

30 December 2026 IST · Local review complete on `feat/m15-shared-learning-infrastructure`. GitHub confirmed [PR #16](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/16) merged at `451f06d`. The annotated v1.0.0 tag remains at `efb400e`.

**Understand and Plan.** Future labs need familiar controls without inheriting JavaScript execution rules. Preserve learner drafts, the 15 published paths, light default, both languages and teacher isolation. See [scope](../ROADMAP.md#react-lab-roadmap).

**Build.** Extracted [navigation and modes](../src/features/learning/LessonNavigation.tsx), [editor](../src/features/learning/SourceEditor.tsx), [guidance](../src/features/learning/Guidance.tsx), bilingual controls, responsive styles and [classroom sessions](../src/features/teacher/Classroom.tsx). Playback owns the timeline length. The slider exposes its current step to assistive technology. Backup validation and controls use the same allowed modes and speeds. JavaScript still owns execution, scoring inputs and visuals. No dependency or storage format changes.

**Test and Review.** A new server-rendered learner test initially expected a bare text node. Updated the assertion to check learner content regardless of wrapper while preserving the negative teacher isolation assertion. Corrected formatting after the edit. Final `pnpm check` passed formatting, lint, strict types, 131 tests across 12 files and production build. [Lab-independent tests](../src/features/learning/learning.test.tsx) exercise a sample lesson, direct classroom entry, language fallback, mode subsets and escaped diagnostics. [History tests](../src/features/history/model.test.ts) cover valid and invalid persisted options.

Local `pnpm test:browser --workers=4` passed all 76 Chrome cases across desktop and emulated mobile, including the [keyboard timeline](../tests/lesson.spec.ts), all 15 deep links, accessibility scans, editing, guest recovery and teacher isolation. Entry JS measured 498,013 bytes before compression. Editor and simulator remain separate chunks. Firefox, physical devices and live screen reader checks were not run. The founder approved M15 after local review.

**Document, Ship and Automate.** Updated [architecture](../ARCHITECTURE.md#m15-shared-learning-infrastructure), roadmap, README and [handoff](../HANDOFF.md). Existing test discovery includes the new tests. Publication authorized for PR review. Check GitHub Actions before merge. No production release or tag at this milestone.

## Milestone 14

**Approved theme follow-up for [PR #16](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/16).** Founder requested light by default across labs. Initial preferences and data reset share the same default. Existing saved themes remain intact. Local pnpm check and 10 Chrome desktop and emulated mobile platform tests passed, including dark device emulation, explicit dark selection, reset and reload.

**Understand and Plan.** Preserve JavaScript learning history and published routes while registering additional labs without exposing unfinished lessons. Local baseline on main at `19b7a40` with Node 24.19.0 and pnpm 11.25.0. Keep existing branding, classroom separation and engine loading.

**Build.** [Lab registry](../src/labs/registry.ts) separates published capabilities from upcoming cards. JavaScript owns its [lesson assembly](../src/labs/javascript/catalogue.ts). The existing catalogue export and route base preserve consumers. No data migration or new engine.

**Test.** Sandbox loopback restrictions prevented the initial Playwright preview check. After stopping that preview and retrying with loopback access, all seven pre-change desktop catalogue and history checks passed. Captured a [compatibility fixture](../src/features/catalogue/__snapshots__/compatibility.test.ts.snap) before moving catalogue assembly. It covers 15 ordered URLs, lesson IDs and example IDs. The path still totals 77 minutes.

| Local production build asset | Before (bytes) | M14 (bytes) |
|---|---:|---:|
| Entry JavaScript | 497,422 | 497,904 |
| Lesson | 21,723 | 21,729 |
| Simulation | 131,204 | 131,204 |
| Editor | 402,742 | 402,742 |

Uncompressed bundle sizes measure download payload before compression. They do not measure device latency. Entry gzip increased from 157.14 to 157.50 kB. Local `pnpm check` passed formatting, lint, strict typing, 127 tests across 11 files and production build. Initial Chrome run passed 69/70. The desktop fresh-browser sharing test timed out at five seconds waiting for the editor at curriculum.spec.ts:58. Mobile passed. Repeating the entire suite with four workers instead of six passed 70/70 Chrome desktop and emulated mobile tests including all 15 deep links, saved progress, backup, sharing and teacher isolation. No assertion or timeout changes. Cause of the first timeout remains unconfirmed. Firefox and physical devices were outside this local run.

**Local review follow-up.** The founder observed blinking on autoplay. Chrome showed the draft label repeatedly switching between saving and saved while the editor stayed mounted. Keep the autosave indicator steady while playing and reserve its width. Preserve per-step writes and storage warnings. After the fix, the label and panel positions stayed stable during sampled playback at 390, 660 and 1440 px. Local pnpm check passed again. All 22 lesson and history Chrome checks passed, including the new pause and reload regression on desktop and emulated mobile. The 70-case run above predates this adjustment.

**Final checks.** Planning `3f186a5`, registry and compatibility `3d479a5`, playback fix `ecfe412`. After moving icon selection to registration and clarifying names and draft status logic, pnpm check passed (127 tests) and all 72 Chrome desktop and emulated mobile cases passed on four workers.

**Review and Document.** Founder approved the local playback fix and authorized a PR. Merge requires separate review. Inspect /labs, resume an edited JavaScript lesson and check that React and AI remain unavailable. See [architecture](../ARCHITECTURE.md#react-lab-architecture), [roadmap](../ROADMAP.md#react-lab-roadmap) and [handoff](../HANDOFF.md).

**Automate and Ship.** Added [registry tests](../src/labs/registry.test.ts), [compatibility coverage](../src/features/catalogue/compatibility.test.ts) and [desktop and mobile route checks](../tests/catalogue.spec.ts) to existing test discovery. Check GitHub Actions on the review branch before merging. No production release or tag at this checkpoint.

## React Lab planning · 29 December 2026

Separate planning cycle for v1.1.0. The existing PDF records the JavaScript release.

- **Understand** — Learners need to explain state updates, renders and effects through direct interaction. Teachers need replay and controlled answer reveal without changing guest progress. The founder requested continuity with JavaScript Lab.
- **Plan** — Founder approved [sections 1–6](../docs/react-lab.md), [24 architecture decisions](../ARCHITECTURE.md#react-lab-architecture) and [all 12 roadmap recommendations](../ROADMAP.md#react-lab-roadmap). Validate batching at M18 before scaling to ten lessons. Reassess effort at M17 and M18.
- **Review and Document** — Requirements approval is recorded in the decision table and [handoff](../HANDOFF.md). Local document review remains pending. GitHub main matched the [PR #15 merge](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/15) at `19b7a40`. The v1.0.0 tag resolves to `efb400e`.
- **Build, Test, Ship and Automate** — Pending for React Lab. Record actual results, regressions, review decisions and workflow links as each milestone proceeds. No React release, user trials or runtime verification claimed.

Planning checks passed on the existing application with Node 24.19.0 and pnpm 11.25.0. pnpm check covered formatting, lint, types, unit tests and build. Local document targets resolved and the plan contains 10 lessons, 24 architecture decisions and 16 milestones. Browser tests were skipped for this documentation-only update.

## v1.0.0 evidence

[Download the original four-page evidence PDF](https://github.com/PuneetShivaay/GuruphoriaLabs/blob/19b7a40/evidence/GuruphoriaLabs-Evidence.pdf) · [Manual submission guide](../HACKATHON.md). This record summarizes the project sessions. Earlier discussion remains in the GeeksForGeeks conversation. Do not publish raw chats containing private information.

## Understand — initial discussion

Puneet teaches live and recorded technical classes in English and Hinglish using OBS. We compared creator tools, classroom participation and learner practice. Selected visual experiments for students to predict, observe and explain execution. Learner validation remains pending.

## Plan — initial designs

- Codex helped compare concepts and draft PROJECT-BRIEF.md. Proposed a browser-based JavaScript simulation with no paid runtime AI requirement.
- The participant requested visual previews before coding. Codex used image generation to produce design/homepage.png and design/javascript-lab.png. The second concept reused the homepage as a visual reference.
- 2026-12-28, local workspace date — organized the existing GuruphoriaLabs project and verified copied design and brief files. Capabilities used include project lookup, file organization and Markdown authoring.
- Exact model identifiers, reasoning effort, session token usage and historical message timestamps were not verified. Do not estimate them.

## 28 December 2026 · Planning discussion (IST, UTC+05:30)

These entries summarize the founder’s requests and Codex’s responses in the GuruphoriaLabs workspace conversation. The date comes from the workspace clock. Individual message times, model identifier, effort and token usage were unavailable.

| Stage | Founder request | Codex work and outcome |
|---|---|---|
| Understand | Review the project before implementation. | Read the README, brief, challenge checklist and evidence draft. Reviewed both static mockups. Identified the need to distinguish timer readiness from callback execution and to keep answers hidden during class. |
| Understand | Use Guruphoria as the brand reference. | Inspected the [homepage](https://guruphoria.netlify.app/) and [Programs page](https://guruphoria.netlify.app/programs) in a browser. Checked rendered typography and colours. Confirmed the mentor-led, free English and Hinglish teaching context. |
| Plan | Check the original brand assets and use GuruphoriaLabs as one word. | Cloned the [parent repository](https://github.com/PuneetShivaay/Guruphoria/tree/5efc22a) separately and inspected its styles, header, logo assets and brand notes. Confirmed Poppins, Inter and the two brand blues. The CSS values take precedence over rounded hex annotations. No parent files were changed. |
| Plan | Establish an independent public project. | Reviewed the GitHub creation settings. The founder created [GuruphoriaLabs](https://github.com/PuneetShivaay/GuruphoriaLabs). Codex configured the local Git remote and verified access to the empty repository. |
| Plan | Preserve production quality as the product grows. | Updated the [brief](../PROJECT-BRIEF.md) with extension criteria for lessons, lab-specific simulations, shared controls, durable links and progress. Established focused commits and ongoing evidence capture. No technology choice was finalized. |

**Planning artifacts** — [README](../README.md), [challenge checklist](../HACKATHON.md), this log and the brief are collected in the initial planning commit with the two pre-existing [homepage](../design/homepage.png) and [lesson](../design/javascript-lab.png) concepts. The images retain their original placeholder branding. No new visuals or application code were created during this review.

**Baseline** — [Initial planning commit](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/f1f8fa86993d37ff86186fa5063f27074b7c723c). The subsequent discussion resolved the logo and tagline.

## 28 December 2026 · Requirements discussion (IST, UTC+05:30)

| Stage | Conversation reference | Decision and evidence |
|---|---|---|
| Understand | Founder selected 1C, 2C, 3B, 4C, 5A and asked how guests resume learning. | Codex compared local progress, anonymous cloud access and registered accounts. The founder chose automatic local guest access with manual backup, classroom and independent use, constrained edits and both learning routes. |
| Plan | Homepage sections 1–2 and branding option B | Confirmed the existing icon and two-blue wordmark, product tagline, optional walkthrough, featured experiment and personalized return visits. |
| Plan | Explore Labs choices 1B, 2B, 3C, 4B, 5B, 6B, 7A, 8A and approval of progress recommendations | Recorded catalogue behaviour, shared progress across paths, completion rules, saved work, backup and teacher isolation in [requirements](../REQUIREMENTS.md). |
| Plan | Founder selected JavaScript target B with A first for the challenge. | Codex separated the eight-topic product goal from the four-topic priority in the [brief](../PROJECT-BRIEF.md), [README](../README.md) and [challenge checklist](../HACKATHON.md). |

Capabilities used include requirements analysis, Markdown editing and Git version control. This is a sanitized discussion summary. Exact message times, model, effort and token usage were unavailable. No implementation or learner testing occurred. Pending items include learner validation, the workshop cutoff, first lesson, timer label and editing limits.

## 28 December 2026 · JavaScript Lab approval (IST, UTC+05:30)

**Plan** — Following the [homepage and curriculum baseline](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/b8ee691468e8862dcb45382262b5b4a7901d0fff), the founder selected 1A, 2C, 3B, 4B, 5B, 6B, 7B, 8B, 9D, 10B, 11A and 12B.

- Decisions 1–4 establish Call Stack first, a 15-lesson target, Learn/Experiment/Predict and topic-dependent visualization.
- Decisions 5–8 establish timeline playback, English and Hinglish, constrained JavaScript editing and simulated time.
- Decisions 9–12 establish progressive prediction formats, full teacher controls, external class links and lesson plus edited experiment sharing. Edited links remain schedule-dependent.

Codex consolidated the [functional requirements and planned checks](../REQUIREMENTS.md#javascript-lab), aligned the brief and README and expanded the challenge checklist. Codex used “Timer” for the output label to match the original mockup. The first lesson and flagship demo serve different purposes. The workshop cutoff and learner validation remain pending.

Capabilities used include requirements analysis, Markdown editing and Git version control. This planning session produced no application code or test results. Exact message times, model identifier, effort and token usage were unavailable.

## 28 December 2026 · Architecture and roadmap (IST, UTC+05:30)

**Plan** — After the [JavaScript Lab requirements](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/0159963140245f2e218aa07ee1e9f3e5d595b473), the founder approved 1A, 2A, 3B, 4A, 5A, 6A, 7A, 8A, 9A and 10A. Codex recorded the [ten decisions](../ARCHITECTURE.md) and reconciled the brief, requirements, README and challenge checklist.

The selected approach combines React and Vite, one modular application, CodeMirror 6, a deterministic simulator, IndexedDB with Dexie and structured lessons. Delivery uses pnpm, feature branches and pull requests, with Netlify preferred and ₹0 monthly targeted.

Codex organized the [roadmap](../ROADMAP.md) into 13 milestones with checkable outcomes. The first complete Call Stack lesson validates the platform before expanding to the flagship example. Scheduling awaits the workshop window. No implementation, deployment or automated run is claimed.

Capabilities used include architecture analysis, milestone planning and Markdown editing. Exact message times, model identifier, effort and token usage were unavailable.

## 28 December 2026 · Roadmap approval (IST, UTC+05:30)

**Plan** — The founder approved all 13 milestones and the [ten planned versions](../ROADMAP.md#approved-version-plan) from v0.1.0 through v1.0.0. The founder selected development autonomy option B and explicitly kept implementation on hold.

Codex updated the roadmap, brief, README and challenge checklist through Markdown editing. Once development is authorized, Codex will handle routine technical decisions and present evidence for founder review after every milestone. For example, M1 and M2 each have a review even though both contribute to v0.1.0.

This entry records planning approval only. No milestone has been completed, no version has been released and no implementation review has taken place. The challenge calendar remains unconfirmed. Exact message times, model identifier, effort and token usage were unavailable.

## 28 December 2026 · M1 project initialization and automation (IST, UTC+05:30)

The founder authorized M1 only and requested review before M2. The target version v0.1.0 also requires M2. No release tag was created.

| Stage | Work and observed result |
|---|---|
| Build | [2d1b9de](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/2d1b9de) introduced a minimal React entry point, Vite, strict TypeScript, ESLint, Prettier, Vitest and the pnpm lockfile. The only visible content is the product heading. |
| Test | Expected a clean checkout to install without changing the lockfile and pass every check. A separate Windows clone of c674d3f with Node 24.19.0 and pnpm 11.25.0 passed a frozen install and pnpm check. Formatting, lint, types, one server-rendered heading test and the production build passed. Git reported a clean checkout. Browser behaviour remains untested. |
| Document | [c674d3f](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/c674d3f) added [setup](../README.md#local-setup), [contributor instructions](../CONTRIBUTING.md) and [agent guidance](../AGENTS.md). |
| Automate | The [workflow](../.github/workflows/ci.yml) ran on Ubuntu. The [branch run](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52313519019) and [pull request job](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52313656609) passed the frozen install and all quality steps for c674d3f. |
| Review | The founder reviewed the local preview, approved M1 and authorized the merge. [PR #1](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/1) merged at [b1d6a87](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/b1d6a87). |

Capabilities used include repository inspection, file editing, dependency management, Git, local test execution and GitHub workflow verification. Exact model identifier, effort, token usage and message timestamps were unavailable.

## 28 December 2026 · M2 platform foundation (IST, UTC+05:30)

The founder requested the existing Guruphoria branding and review before M3. Codex inspected the parent header and CSS and verified identical file hashes for the copied logo and favicon. The parent repository was left untouched.

| Stage | Work and observed result |
|---|---|
| Build | [8afbe6e](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/8afbe6e) connects responsive navigation, theme and language controls, four topic previews, direct lesson routes and recovery pages. Small preference values use local storage with an in-memory fallback. Learner records remain planned for IndexedDB in M10. |
| Test | [f4bc0c7](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/f4bc0c7) adds production browser checks. Six Vitest cases and six Chrome checks passed locally. At 1280×800 and 360×800, keyboard navigation reached the timer lesson, refresh kept its URL, theme and language survived navigation, and blocked storage left the app usable. Mobile tests used a touch-enabled viewport on desktop Chrome. |
| Review | Desktop and mobile screenshots revealed a low-contrast logo on the dark header. Added a white backing in dark mode and rechecked the 360px lesson preview. [PR #2](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/2) awaits founder review. |
| Document | README explains preview scope and the deep link. Contributor instructions explain how to run the browser suite. |
| Automate | The [branch run](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52332928618) and [PR run](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52332936923) passed for f4bc0c7, including the production browser checks. |

Capabilities used include source review, React and CSS authoring, browser automation, screenshot inspection, Git and GitHub Actions verification. Exact model identifier, effort, token usage and message timestamps were unavailable.

## 28 December 2026 · Foundation tag and M3 (IST, UTC+05:30)

The founder merged [PR #2](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/2) and requested the foundation tag and standalone Call Stack engine. Codex published the annotated [v0.1.0 tag](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.1.0) and verified its remote target against [e774356](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/e7743569be4fe5244169c2e634c3c8c4f0b73039). The tag contains M1 and M2 only.

| Stage | Evidence and outcome |
|---|---|
| Build | [6d1306c](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/6d1306c) parses and validates the synchronous subset, then captures stack frames, local values, return values, source ranges and console rows. Runs support cancellation and resource limits. |
| Test | [9dbffd2](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/9dbffd2) verifies nested returns, deterministic replay, unsupported input, cancellation and limits. Expected inner return 4, outer return 8 and logged values 3 then 8. The trace matched those expectations. Native Chrome logged 3 then 8 for the same fixed fixture. |
| Review | Type checking exposed broader parser types than the supported grammar. Added validation and reran checks. Plain JSON omitted undefined locals from size estimates. Added accounting and a regression test. [PR #3](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/3) awaits founder review. |
| Document | [Engine contract](../docs/call-stack-engine.md) explains the subset, diagnostics, limits and verification steps. |
| Automate | [Branch](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52334984522) and [PR](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52334994347) checks passed at 9dbffd2. Local formatting, lint, strict types, 37 Vitest cases, production build and eight Playwright checks passed. The two browser profiles use desktop Chrome, one with mobile emulation. |

Capabilities used include version control, TypeScript authoring, parser integration, automated testing, documentation and CI verification. Exact model, effort, token usage and message timestamps were unavailable.

## 28 December 2026 · M4 first interactive lesson (IST, UTC+05:30)

The founder approved and merged [PR #3](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/3) at [8610417](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/8610417), then authorized M4 and requested review before M5.

| Stage | Evidence and result |
|---|---|
| Build | [b20f7de](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/b20f7de) connects CodeMirror, shared playback, stack frames, console and bilingual guidance to the M3 trace. A second example uses the same engine without modifications. |
| Test | [661393c](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/661393c) checks both examples. At step 4 the active frame was greet above welcome and script. The next step returned the greeting. Previous restored the frame and next source line. Guided output was Hello, Asha! and the practice output was 120. Both matched expectations. |
| Review | Phone-size inspection found controls covering stack frames. Moved the toolbar above the mobile stack and rechecked three visible frames in dark mode at 360px. Checked desktop light mode at 1280px. Split the initial 542 kB lesson bundle into separate editor and lesson imports and rebuilt. [PR #4](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/4) awaits founder review. |
| Document | [Review instructions](../README.md#try-the-call-stack-lesson) explain playback, editing and temporary completion. [Content guidance](../docs/call-stack-engine.md) describes adding a practice example. |
| Automate | The [branch](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52337170705) and [pull request](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52337179139) runs passed at 661393c. Local checks passed formatting, lint, strict typing, 40 Vitest cases, production build and 18 Playwright cases, including autoplay, fullscreen, restore confirmation and invalid edits. Mobile checks used touch-enabled Chrome emulation. |

Codex capabilities included repository inspection, dependency integration, component and test authoring, visual inspection, Git and CI verification. Exact model identifier, effort, token usage and message timestamps were unavailable.

## 28 December 2026 · M4 approval, v0.2.0 and M5 (IST, UTC+05:30)

The founder approved and merged [PR #4](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/4), then authorized the tag and M5 only. Codex verified the published annotated [v0.2.0 tag](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.2.0) points to [05dbd9a](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/05dbd9a38d3aa3a6b26cdfe2278fa1e84a31f120). The tag excludes the M5 branch.

| Stage | Evidence and observed outcome |
|---|---|
| Build | [8c22bea](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/8c22bea) adds deterministic timer tasks and Promise reactions. [dad8675](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/dad8675) exposes rewindable queues and results in bilingual lessons. |
| Test | The simulator, rendered lessons and trusted Chrome fixtures matched the expected Start → End → Timer and Start → End → Promise → Timer orders. The Promise replay at 1× and 2× preserved the output. Rewind restored both queues, clock and console. Chained handlers yielded 4 then 8 from 3. |
| Review | Inspected light desktop and dark mobile Chrome views. Increased console space and verified the full four-line result fits at both test widths. Mobile tests use touch emulation. [PR #5](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/5) awaits founder review. |
| Document | Added [review steps](../README.md#compare-timers-and-promises) and [scheduling boundaries](../docs/call-stack-engine.md#event-loop-and-promises), including omitted browser timing effects and unsupported Promise adoption and rejection. |
| Automate | Local formatting, lint, type checks, 63 unit tests, production build and 28 Playwright cases passed. [Branch run](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52339743572) and [PR checks](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52339749937) passed at dad8675. |

Codex capabilities included Git tagging, TypeScript simulation and UI development, browser comparison, screenshot inspection and CI verification. Exact model identifier, effort, token usage and message timestamps were unavailable.

## 28 December 2026 · M5 approval, v0.3.0 and M6 (IST, UTC+05:30)

The founder approved and merged [PR #5](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/5), requested a tag and authorized the homepage and catalogue through founder review. Codex verified that the remote annotated [v0.3.0 tag](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.3.0) resolves to the M5 merge [68c2d4b](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/68c2d4b121bf92e68453884b2112c17df52b3a7a).

| Stage | Evidence |
|---|---|
| Understand | New visitors need a working example before choosing a lab. Returning learners need a clear next step. |
| Plan | Reuse a published lesson, derive estimates from available content and keep React and AI informational. Keep prediction scoring for M7 and persistent guest storage for M10. |
| Design | Retain the Guruphoria icon, wordmark, blue palette, Poppins and Inter. Pair the bilingual introduction with playback controls and a console. Stack the player below the introduction on mobile. |
| Build | [c66cdb2](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/c66cdb2) connects the catalogue, demo, quick tour and in-memory resume to existing routes and playback. |
| Test | [5c15d80](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/5c15d80) checks published totals, alternative featured content, preview restrictions, tour controls and paused resume. The featured console showed Start → End → Promise → Timer with zero lesson credit. |
| Review | Inspected Chrome at 1280px in light mode and 360px in dark mode. Resolved a Windows filename collision and normalized local line endings without changing the tracked lesson CSS. [PR #6](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/6) awaits founder review. |
| Document | Added [review and demo replacement instructions](../README.md#review-the-homepage-and-catalogue) and [state boundaries](../ARCHITECTURE.md#homepage-and-catalogue). |
| Automate | Formatting, lint, TypeScript, 65 unit tests, production build and 32 desktop and emulated touch browser cases passed locally. [Branch](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52342089579) and [PR](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52342098138) checks passed at 5c15d80. |

Codex used Git, TypeScript, browser testing, screenshot review and GitHub Actions verification. Exact model identifier, effort, token usage and message timestamps were unavailable.

## 28 December 2026 · M6 approval, v0.4.0 and M7 (IST, UTC+05:30)

The founder approved and merged [PR #6](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/6), requested v0.4.0 and authorized Predict and Experiment through founder review. Codex verified the remote annotated [v0.4.0 tag](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.4.0) resolves to [24872cd](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/24872cdd8dab2e87b5172bc9bdd49acba09b78fa).

| Stage | Evidence |
|---|---|
| Understand | Learners need to commit to a prediction before seeing the trace and understand where an answer first diverges. Incorrect answers must allow further practice. |
| Plan | Share first-attempt history by example ID across routes. Use authored questions for original examples and the existing interpreter for edits. Defer saved drafts and named experiments to M10. |
| Design | Retain the existing brand and lesson controls. Use numbered output selections for ordering, single choices for greetings and prices, and a paired original and edited console comparison after playback. |
| Build | [923c25b](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/923c25b) separates reusable scoring and React state from JavaScript question content. |
| Test | [7d7a593](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/7d7a593) verifies the first mismatch at output 3 in English and Hinglish. A correct lesson retry after a wrong demo answer kept first attempts at 0/1 and retries at 1/1. The edited example yielded 42 alongside the original greeting without lesson credit. |
| Review | Inspected the desktop homepage in Chrome. Moved demo focus to the first option and kept numbered choices from shifting during selection. [PR #7](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/7) awaits founder review. |
| Document | Updated [review steps](../README.md#review-predict-and-experiment) and [question and scoring boundaries](../ARCHITECTURE.md#prediction-and-experiment-boundaries). Refresh clears attempts. Leaving a lesson loses unsaved edits. |
| Automate | [2feca8f](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/2feca8f) fixes Windows CSS checkout consistency after Prettier flagged line endings. Local formatting, lint, type checks, 73 unit tests, production build and 36 desktop and emulated mobile browser cases passed. See [branch automation](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52346850886) and [PR checks](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/7/checks). |

Codex used Git tagging, TypeScript and React development, browser tests, screenshot review and GitHub Actions. Exact model identifier, effort, usage and message timestamps were unavailable.

## 28 December 2026 · M7 merge and M8 (IST, UTC+05:30)

The founder asked to advance one milestone and document enough context to resume without repeating planning discussions. Codex verified [PR #7](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/7) merged into main at [7cea69a](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/7cea69a).

| Stage | Evidence |
|---|---|
| Understand | Show what happens to the caller while an async function waits and how the original frame returns. |
| Plan | Reuse the interpreter and FIFO microtask queue. Show suspension and resumption in both languages. Cover a fulfilled Promise and a pending chain. |
| Build | [8a148e6](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/8a148e6) adds continuation scheduling and bounds tests. [a74de40](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/a74de40) publishes the guided lesson, predictions, bilingual queue guidance and optional timer practice. |
| Test | A trusted Chrome fixture and simulator matched Loading → Caller → Ready. Rewind restored the script, pending continuation and Loading alone. Practice printed Start → 11 → Timer. Unit cases covered repeated waits, nested calls, retained locals, FIFO and unsupported inputs. |
| Review | All four priority topics now have one lesson each, 21 minutes total. Top-level await, rejection and Promise adoption remain unsupported. [PR #8](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/8) awaits founder review. |
| Document | Added the [handoff](../HANDOFF.md), [review walkthrough](../README.md#review-async-functions) and [engine scope](../docs/call-stack-engine.md#async-functions). |
| Ship | Published the review branch. The last verified tag remains v0.4.0. Release v0.5.0 covers M7 and M8 after approval and merge. |
| Automate | Formatting, lint, TypeScript, 83 unit tests and build passed. The first browser run passed 39/40 with one desktop Call Stack autoplay timeout. All 40 passed on an unchanged desktop and emulated touch rerun. See [branch workflow](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52349560618) and [latest PR checks](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/8/checks). |

Codex used Git, TypeScript and React, Chrome comparisons, Playwright and GitHub Actions. Exact model identifier, reasoning effort, token use and message timestamps were unavailable.

## 29 December 2026 · M8 merge and brand reference (IST, UTC+05:30)

Verified [PR #8](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/8) merged at 13cfbdd. The [branch](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52349688732) and [PR](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52349701045) checks passed at 7c819c6. The founder supplied the Guruphoria palette, type weights, logo guidance and voice for reuse across projects. Codex consolidated these in [BRAND.md](../BRAND.md) with a reusable CSS example. Dark overrides reflect the existing app. No runtime styling was changed.

## 29 December 2026 · v0.5.0 and M9 (IST, UTC+05:30)

After merging [PR #9](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/9), the founder authorized the tag and classroom milestone with review before M10. Codex verified the annotated remote [v0.5.0 tag](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.5.0) resolves to the planned M8 merge [13cfbdd](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/13cfbdd110938ad0dda69c0918980970046ede7b). The M9 branch starts from the subsequent brand guide merge bbf146d.

| Stage | Evidence |
|---|---|
| Understand | A teacher needs to pose questions and control which answers appear while preserving the learner's work and scores. |
| Plan | Separate the presentation workspace and prediction history. Start with guidance and console covered. Reuse traces, examples, fullscreen and playback. Use explicit text downloads for teacher saves. |
| Build | [068f9f3](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/068f9f3) adds the classroom controls, independent reveal states, direct example links, local downloads and bilingual guidance. |
| Test | [499e43f](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/499e43f) verifies rewind, restart, individual rows, fullscreen topic switching, teacher predictions, learner draft restoration, text sizing, original-only links and downloaded content. |
| Review | Inspected light desktop and Hinglish mobile Chrome layouts. Widened clipped language and size controls and kept fullscreen active when changing topics. Reviewed bilingual guidance and removed computed values from assignment and return explanations while output is covered. |
| Document | Updated the [classroom walkthrough](../README.md#review-teacher-mode), [architecture](../ARCHITECTURE.md#classroom-isolation) and [handoff](../HANDOFF.md#classroom-handoff). |
| Ship | Opened [PR #10](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/10) for founder review. v0.6.0 remains pending. |
| Automate | Formatting, lint, TypeScript, 83 unit tests, production build and 46 desktop and emulated mobile Chrome cases passed locally. The [branch workflow](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52422669567) and [PR checks](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52422675219) passed at 499e43f. |

The [branch run at e1d8998](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52422939725) missed focus on the first Tab while the [parallel PR run](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52422944449) passed. The navigation test now waits for the skip link to mount before sending Tab. The focus assertion and timeout are unchanged. The local quality suite and all 18 repeated desktop and mobile platform cases passed. See [current PR checks](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/10/checks).

### OBS rehearsal

An isolated portable OBS Studio 32.1.2 scene loaded the local production bundle in a 1920 × 1080 Browser Source. A temporary browser harness advanced the Promise example to the end and reported no console rows or guidance before reveal, exactly one row containing Start after reveal, and Hinglish completion guidance after switching language. Document and viewport dimensions matched. No recording or stream was started. The temporary scene and portable copy were removed. This verifies the scripted presentation path. A live teaching session remains untested.

Codex used Git, React and TypeScript, Chrome screenshots, Playwright, OBS and GitHub Actions. Exact model identifier, effort, token usage and message timestamps were unavailable.

## 29 December 2026 · M9 approval, v0.6.0 and M10 (IST, UTC+05:30)

The founder reported merging [PR #10](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/10), authorized v0.6.0 and requested Guest Learning History with review before M11. Codex verified the remote annotated [v0.6.0 tag](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.6.0) resolves to the M9 merge [0118f91](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/0118f915dce0e69fcbd7bff03dc180e4bf4fc425).

| Stage | Evidence |
|---|---|
| Understand | Guests need to return to the same code and step after refresh, keep independent copies and move their progress manually without an account. |
| Plan | Use the approved Dexie storage layer and [define conflicts](../ARCHITECTURE.md#guest-backup-conflict-policy-m10) before implementing imports. Preserve local changes on merge. Keep teacher sessions isolated. |
| Build | [27f91f8](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/27f91f8) adds revisioned storage and validated backup data. [6156083](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/6156083) connects draft restoration, prediction history, bookmarks, named experiments, homepage activity and bilingual data controls. |
| Test | [ad8373d](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/ad8373d) verifies paused restore with edited optional code and speed, teacher isolation, save rename and deletion, cancelled resets, invalid backups, merge and replacement. A stale tab could not overwrite newer code. A mismatched engine version retained the draft and waited for Run. Blocked IndexedDB left playback usable. |
| Review | Inspected populated My Progress in English at 1240px and Hinglish at 360px. One completed lesson showed 1/4 and 25%. Tested with disposable browser profiles and synthetic examples. |
| Document | Added a [guest walkthrough](../README.md#review-guest-history), storage limits, reset behaviour and [continuation notes](../HANDOFF.md#guest-history-handoff). |
| Ship | Published [PR #11](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/11) for review. v0.7.0 awaits approval and merge. |
| Automate | Formatting, lint, strict TypeScript, 87 unit tests, production build and 56 desktop and emulated mobile Chrome cases passed locally. |

The initial [PR run](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52425582768) and [branch run](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52425575621) exposed a mobile backup replacement race. My Progress displayed restored completion before IndexedDB committed. Immediate reload could lose scores. The fix keeps the last settled snapshot visible and marks data controls busy until the write settles. The original reload assertion stayed unchanged. All 20 repeated local history cases passed after the change. See [latest PR checks](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/11/checks).

Codex used Git, TypeScript, React, IndexedDB, Playwright, screenshot review and GitHub Actions. Exact model identifier, effort, token counts and message timestamps were unavailable. No real guest backup or learner source was included.

## M10 release and M11 Curriculum and Sharing · 29 December 2026 IST

The founder confirmed merging [PR #11](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/11) and requested the M10 tag, curriculum and sharing work, evidence and handoff. Verified the remote annotated [v0.7.0](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.7.0) resolves to [76ccf01](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/76ccf01). Started M11 from that merge.

| Stage | Observed decision or result |
|---|---|
| Understand | Learners need an ordered path and direct topic access without losing their four existing lessons, drafts or scores. Sharing must protect the recipient’s work. |
| Plan | Keep published IDs and example answers stable. Add 11 bilingual lessons, reuse the bounded interpreter and isolate incoming previews. Follow [BRAND.md](../BRAND.md). |
| Build | [e51b1c5](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/e51b1c5) connects 3 Call Stack, 4 Event Loop, 4 Promises and 4 Async / Await lessons, estimated at 77 minutes. Both routes and Teacher Mode use the catalogue. Verified the official [JavaScript Course](https://www.youtube.com/playlist?list=PLdQ4nlY2CkwXzTQIgraKSwNSa1i_xm0eO) playlist title and link. |
| Test | Content checks compared simulated output to each authored expectation and exercised both languages. [Browser tests](../tests/curriculum.spec.ts) exercised path and topic navigation, typed retries after reload, classroom switching, fresh-browser reproduction, unsupported code, malformed links and draft preservation. |
| Review | Strict TypeScript caught a Windows module casing conflict. Renamed the parser to shareLink.ts. Reviewed Chrome at 1280 and 360 px. [2054bc3](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/2054bc3) corrected the mobile heading and wrapped duration. Rechecked visually and reran 14 affected Chrome cases successfully. |
| Document | Updated [architecture](../ARCHITECTURE.md), [walkthrough](../README.md#review-curriculum-and-sharing), brief, challenge notes, roadmap and [handoff](../HANDOFF.md). |
| Ship | Published [PR #12](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/12) for founder review. The v0.8.0 tag and M12 await approval and merge. |
| Automate | Local pnpm check passed formatting, lint, strict types, 123 unit tests and the production build. All 60 desktop and emulated mobile Chrome cases passed. Vite warned about the 506.71 kB entry chunk. Review load performance in M12. The [implementation branch run](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52429182291) passed. See [PR checks](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/12/checks). |

**Typed predictions** shipped on the review branch alongside selection and ordering. First attempts and retries share a question ID. Imported answers are graded again.

**Edited links** shipped separately from plain lesson and original example links. A successful run enables copying. Recipients can read the source, including through browser history. A preview has no learner persistence. Long links can be truncated in transit.

Codex used Git, React, TypeScript, Vitest, Playwright, Chrome, GitHub Actions and public playlist metadata. Only synthetic examples were used for review. Session usage, exact model variant and effort were unavailable.

## M11 release and M12 verification · 29 December 2026 IST

The founder confirmed merging [PR #12](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/12), requested release verification and deployed main to Netlify. GitHub reported the merge and the remote annotated [v0.8.0](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.8.0) resolved to 006599fa725f99cb0bbe3d66fed98e0d78478af3.

| Stage | Observed decision or result |
|---|---|
| Understand | Verify that learners can open a link without logging in, refresh and complete the intended lesson. Preserve the parent Guruphoria site and teacher isolation. |
| Plan | Separate the published baseline from the PR preview. Compare the candidate revision, routes and output with the catalogue. Keep the zero-cost target and record recovery steps. |
| Build | [d86b05d](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/d86b05df2dea367fa605e85720ec484db6da3461) adds the Netlify configuration, HTML revision marker, [release suite](../tests/release.spec.ts), [axe scans](../tests/accessibility.spec.ts) and deferred loading. |
| Test | Frozen install and pnpm check passed including 123 unit tests. Local Chrome passed 66 cases. Edge passed 18 focused cases. Both desktop and emulated mobile used disposable profiles. |
| Review | Initial scans flagged the CodeMirror scroll area on both viewports. An explicit keyboard tab stop fixed the finding. Six routes passed the selected automated WCAG A/AA checks in light English and dark Hinglish. Vite entry size decreased from 506.71 to 493.28 kB, or 155.72 kB gzipped for the candidate. The initial homepage deferred the simulator, editor and progress screen. These are bundle and request checks, not field performance measurements. |
| Document | Updated the [handoff](../HANDOFF.md), architecture, roadmap and [release runbook](../docs/release-verification.md) with deployment settings, credit limits and rollback instructions. The actual team balance is private. No rollback or paid change was performed. |
| Ship | The founder's [live baseline](https://guruphorialabs.netlify.app/) returned HTTP 200 on all 15 direct lesson loads and reopened the editor after reload. The classroom opened and a synthetic shared example printed 42. Its entry asset matched the M11 build. The baseline predates the HTML revision marker. |
| Automate | Netlify [preview deploy](https://app.netlify.com/projects/guruphorialabs/deploys/6b335a9ce029c012dbc64c5e) served the exact d86b05d revision. All four public Chrome checks passed, including every lesson's expected output after reload on both viewports. See [PR #13 checks](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/13/checks) for subsequent builds. |

Windows Playwright Firefox failed at launch with spawn UNKNOWN before any application assertion. The [Linux branch run](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52469062446) passed Chrome and the 18 focused Firefox cases. The preview returned revalidating HTML, a one-year immutable hashed script and a working logo. Automated checks cannot establish real-device or screen-reader usability. Codex used Git, TypeScript, Playwright, axe, browser profiles and GitHub and Netlify deployment metadata. Exact model variant, effort and token usage were unavailable. No personal learner data was used.

## M12 release and M13 preparation · 29 December 2026 IST

The founder confirmed the M12 merge, requested final checks and chose to submit the form manually. After a local review, the founder approved the Guruphoria footer and requested [PR #14](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/14) without merging.

| Stage | Observed decision or result |
|---|---|
| Understand | Keep the parent brand familiar and the learner workspace focused. Separate public project proof from private submission details. |
| Plan | Verify release identity, fresh setup, navigation, automated checks and the 10 MB evidence budget. Keep release promotion and submission separate. |
| Build | [2d2de90](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/2d2de90) adds the approved footer, shorter location, social and program links, and external tab isolation. Lessons keep the compact strip. Teacher Mode hides the footer. |
| Test | The public release suite passed all four desktop and touch cases on main, including all 15 lesson reloads and expected output. A fresh anonymous v0.9.0 clone installed from the frozen lockfile and passed pnpm check. The M13 working tree passed 123 unit tests and 68 Chrome cases. |
| Review | The footer repeated a phrase in the Hinglish heading. Two browser selectors failed until scoped to the intended heading. A temporary clone also duplicated unit discovery, so its source was moved out and only the 123 project cases were counted. Reviewed the mockups, production captures and tracked history for private material. Targeted credential-pattern checks found no matches. Older author metadata includes a personal contact. No history was rewritten. |
| Document | Updated the project documentation, [handoff](../HANDOFF.md) and [submission guide](../HACKATHON.md). Rendered and inspected four PDF pages, checked all eight stage labels and 20 link annotations. The file is 611,521 bytes. |
| Ship | [PR #13](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/13), production HTML and the remote [v0.9.0 tag](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.9.0) matched 9d4a9d4546d68bab829794f415ff651babf4d513. The PDF shows that verified baseline. The footer is in the M13 review branch. |
| Automate | [Main CI](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52470064583) passed. See [M13 checks](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/14/checks) for Chrome, Firefox and Netlify status on the review revision. |

Codex based on GPT-6 assisted this evidence session with Git, TypeScript, Playwright, Chrome PDF printing, Poppler and pypdf. Exact historical models, effort and usage totals were unavailable. No raw conversation, private backup or registration data is attached.

## Production release · 29 December 2026 IST

The founder merged [PR #14](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/14), authorized production verification and tagging, and reserved form submission for manual completion.

| Check | Observed outcome |
|---|---|
| Release identity | The PR merge, remote main, production HTML and dereferenced annotated [v1.0.0](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v1.0.0) tag agreed on [efb400e](https://github.com/PuneetShivaay/GuruphoriaLabs/commit/efb400e56deb31a316f3ee272209ec0daa3c70b1). The release tag object is `640802bbd21fdf9161bcef356351dd951fdd494c`. |
| Public verification | The [release suite](https://github.com/PuneetShivaay/GuruphoriaLabs/blob/v1.0.0/tests/release.spec.ts) passed all four cases against [production](https://guruphorialabs.netlify.app/) in 23.6 seconds. All 15 direct lesson routes loaded, reloaded, matched expected console output and registered completion in disposable desktop and touch Chrome profiles. |
| Automation | The [main workflow](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52484831026) passed with 123 unit tests, 68 Chrome cases and 20 Firefox cases. Mobile coverage used touch emulation. |
| Final evidence | Recaptured production screenshots including the approved footer. Rendered and inspected the [four-page PDF](GuruphoriaLabs-Evidence.pdf) with 20 link annotations, all eight lifecycle headings and the published version and revision. File size is 608,993 bytes. The tag retains the original candidate report. |

## Remaining evidence

The production release is complete. The founder will submit manually. No form was filled or sent and no receipt has been recorded. Workshop timing, signed-in attachment rules and learner feedback remain unconfirmed.

For each session retain date and time zone, stage, prompt and response references, model and effort when available, usage if reported, capabilities, decisions, changed files, checks, outcomes and commit or release links. Keep private exports out of public Git history. Include only sanitized evidence in the final upload.

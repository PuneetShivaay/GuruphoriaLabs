# GuruphoriaLabs development handoff

Updated 31 December 2026, IST. Verify GitHub branch, merges and tags before continuing.

## Where we stopped

**M29 · Pull request review.** On `feat/m28-release-verification`, M28 is committed locally as `18fb6e6` including the history hover fix. The founder approved M28. M29 contains documentation and the submission PDF. The founder approved publication in [PR #25](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/25). Wait for founder review before merging. No new tag or form submission.

1. Review [GuruphoriaLabs-Evidence.pdf](evidence/GuruphoriaLabs-Evidence.pdf) (34 pages, 875,799 bytes), [release notes](docs/release-1.1.md) and [form guide](HACKATHON.md). Pages 1–6 summarize the eight stages, 7–30 contain historical session summaries and 31–34 list the 94 commits through M28.
2. Review the combined M28–29 changes in PR #25. Check CI, especially the corrected two-lab demo assertion. Wait for merge approval.
3. After merge, compare GitHub main and the Netlify release revision. Repeat the [release suite](docs/release-verification.md), check hover spacing and verify the public PDF hash. Tag the approved revision v1.1.0 only after verification and authorization.
4. The founder submits the form manually. Use only the reviewed repository PDF. Private references are under `evidence/private/GuruphoriaLabs-References/v1.1.0-rc/`.

PDF SHA-256 · `ECCC45E0642DA3A844CA34AD946E89085361528FBF714CDA12E17308A067F619`

## M28 review reference

**M28 · Release verification · Founder review.** [PR #24](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/24) merged into main at `0398e3ead1fcd671db9af8d6c50068ac05e6e77b`. [Production](https://guruphorialabs.netlify.app/) served this revision on 31 December 2026 IST. Six production Chrome checks passed across desktop and emulated touch in 59.6 seconds. See [M28 evidence](evidence/EVIDENCE-PACK.md#milestone-28).

[Main CI](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52904275810) passed 132 Chrome cases and failed two because the demo assertion expected one progress bar. Firefox was skipped. The local correction in `tests/catalogue.spec.ts` checks zero credit separately on each lab card. Both Chrome cases passed locally. All eight focused Firefox checks passed against the local production build, covering the demo and release suite on desktop and emulated mobile. No physical-device, memory profiling or manual accessibility audit was performed. Include the correction in PR #25 and require a green run there. Local pnpm check passed with 228 unit tests and a 515.47 kB entry bundle warning. Formatting and lint also passed for the subsequent selector change.

Local branch `feat/m28-release-verification` contains uncommitted test and documentation work. Wait for founder review before M29. Keep both milestones in PR #25. No release tag, push, PR or submission this milestone. Latest existing tag is v1.0.0.

For a short review, open [React Lab](https://guruphorialabs.netlify.app/labs/react), try [Batching](https://guruphorialabs.netlify.app/labs/react/state-updates/batching) and check [My Progress](https://guruphorialabs.netlify.app/progress). In M29 refresh the evidence PDF under 10 MB, align the release documentation and verify the final deployed revision after merge. The founder submits the form manually.

## M27 review reference

**M27 · Platform integration · PR review.** Branch `feat/m25-react-classroom` follows [PR #23](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/23) at `3f61fe5`. M25 and M26 are committed locally as `6ec3fe1` and `1b484ef`. The founder approved M27 for publication with M25–26 in [PR #24](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/24). The revised React topic panel was checked at 360 and 1200 pixels with no horizontal overflow. Merged in PR #24.

1. With `pnpm dev`, open [all labs](http://127.0.0.1:5173/labs). Search for useEffect and call stack. Check the two available labs and the AI announcement.
2. Open [React Lab](http://127.0.0.1:5173/labs/react). Try the path or expand State updates and open Batching. Pause midway, return home and continue. Check [combined progress](http://127.0.0.1:5173/progress) and the JavaScript prerequisite links.
3. Verify navigation in the phone layout, footer links and a shared classroom URL. Old lesson preview links redirect to the corresponding public lesson with query and fragment preserved.

M27 pnpm check passed formatting, lint, type checking, 228 unit tests and the production build. Vite warned about the 515.14 kB main bundle. Seven of eight focused Chrome cases passed together. The mobile batching case timed out during page setup and passed alone in 4.5 seconds. Desktop and touch emulation covered search, navigation, paused resume, combined progress, old classroom URLs and unavailable routes. Full release and cross-browser checks remain for M28.

**Release priorities.** M28 verifies the release candidate and public deep links. M29 updates the submission evidence PDF under 10 MB and aligns the public repository, release tag, live site and setup guide. Keep the eight lifecycle stages, model and capability evidence, AGENTS.md, tests and commit history accessible. Founder submits the form manually.

**Later improvements.** Profile the main bundle, refine search synonyms and ranking, benchmark time estimates with learners and investigate the previous parallel browser timeout if it recurs. Keep these off the critical release path unless a regression appears.

## M26 review reference

1. Run `pnpm dev`. In [Batching](http://127.0.0.1:5173/preview/react/state-updates/batching) choose Experiment → Functional. Edit, run, pause, bookmark the example and save a named version with a private note. Reload [My progress](http://127.0.0.1:5173/progress) and resume. Confirm the code, speed and paused step. Ordinary lesson URLs start in Learn.
2. Try an unfinished JavaScript lesson, then check Continue learning. The local preview counts 15 JavaScript and 10 React lessons. React joined the catalogue in M27. Teacher activity and unsubmitted answers stay separate.
3. In Experiment → Share & import, download a file or copy a short link. Open it, edit and run, then use Save as Mine. Check that only the explicit copy enters saved experiments. Links use this server's origin. Localhost QR codes require a reachable origin on another device.
4. Export a private backup before testing resets. Reset React progress and check that marks and saves remain. Import and merge twice. A conflicting React draft with different code is recovered as a named copy. A v1 JavaScript backup leaves React work alone. Replace requires confirmation.
5. If another tab saved first, export the in-memory work before reloading. Reload and merge the backup. Data stays in the current browser profile and origin. [M26 evidence](evidence/EVIDENCE-PACK.md#milestone-26).

M26 verification passed 228 unit tests and 24 Firefox platform cases. Chrome passed 131 of 132 cases together and the desktop batching timeout passed in isolation. Vite warned about the 506.51 kB entry bundle. For Firefox in this workspace set `$env:PLAYWRIGHT_BROWSERS_PATH="$PWD\node_modules\.cache\m26-browsers"` in the testing shell. The global Firefox copy failed to launch.

## M25 review reference

1. Start `pnpm dev`. Open [Batching](http://127.0.0.1:5173/preview/react/state-updates/batching) → Experiment → Functional. Edit and run a counter, start playback and enter Teacher Mode. It starts from the prepared example. Exit and verify the learner’s own code and paused position remain.
2. Open [Cleanup in class](http://127.0.0.1:5173/preview/react/effects/cleanup?teach=guided). Choose Checkpoint, reveal the explanation and output independently, then step through the final cleanup. Switch to Mistake or compare with it. Edit the code and check that the results disappear until Run and a new reveal.
3. Add examples to Teaching sequence. Switch lessons and return to a queued item. Sequences last until exit. Under Share & files, save and reopen a teacher file. Links and QR use the original code unless edited code is explicitly included. A localhost QR will not open this server on a separate phone. React is still a development preview.
4. Try Presentation and Recording at 125%. Hide controls. Focus the stage outside the editor to use Space, arrows, R, O and G. H toggles controls and Escape restores them. Use Shortcuts to disable teaching keys. Recording mode prepares the browser view for capture and does not start OBS.
5. [M25 evidence](evidence/EVIDENCE-PACK.md#milestone-25) · [Classroom limits](docs/react-jsx-engine.md#m25-classroom).

## M24 review reference

1. Run `pnpm dev`. In [JSX](http://127.0.0.1:5173/preview/react/fundamentals/jsx), choose Experiment and change Asha to Isha. Check that playback is unavailable until Run. Open Compare with original to see both sources and outcomes.
2. Enable Auto-run and change Isha to Dev. After 600 ms of inactivity, a fresh trace should appear paused. Break a closing brace. Inspect the diagnostic, then choose Recover working code. Restore code returns to the authored example instead.
3. In [Batching](http://127.0.0.1:5173/preview/react/state-updates/batching) → Experiment → Functional, seek to the end and click the counter again. Replace the three increments with n + 2. Run and compare. Two clicks should produce 6 versus 12.
4. Expand Saved experiments, enter a name and optional note, then save twice. Reload and reopen the same example to search, load and remove one version. Saved versions are local to the browser and origin. Unsaved drafts and course scores remain temporary. Current JavaScript backup files exclude React saves.
5. [M24 evidence](evidence/EVIDENCE-PACK.md#milestone-24) · [Experiment limits](docs/react-jsx-engine.md#m24-experiment-workflow).

## M23 review reference

1. Start `pnpm dev`. Open [JSX](http://127.0.0.1:5173/preview/react/fundamentals/jsx) → Predict → Practice. Pick App, Commit, Welcome. Check the first mismatch, replay and retry with App, Welcome, Commit. Learn should show a first miss and a latest success.
2. Try Practice in Predict on [Variables](http://127.0.0.1:5173/preview/react/state-and-events/variables) for typed input, [Snapshots](http://127.0.0.1:5173/preview/react/state-and-events/snapshots) for multiple selections and [Child renders](http://127.0.0.1:5173/preview/react/rendering/children) for true or false.
3. In Learn, expand Interview and choose a confidence rating. Under Proficiency open the module assessment, answer five questions and retake it. First and latest scores stay separate. A score below 4/5 leaves the next lesson available.
4. Completed attempts and ratings survive navigation within the preview. Incomplete assessment answers reset on leaving Learn or the lesson. M26 persists submitted results and ratings across reloads. [M23 evidence](evidence/EVIDENCE-PACK.md#milestone-23).

## M22 review reference

1. Run `pnpm dev` and open [Dependencies](http://127.0.0.1:5173/preview/react/effects/dependencies). At the second commit the button reads Count 1 but the virtual title still reads Count 0. Step forward to see the title update. Compare Practice without a list and Mistake with an empty list.
2. Follow the link to [Cleanup](http://127.0.0.1:5173/preview/react/effects/cleanup). Follow timer 1 through cleanup and timer 2 through unmount. Rewind from zero active timers to one. Mistake should leave two. The title and timers are simulated entirely inside the worker.
3. Try Predict, Experiment and Hinglish. Open Learn by topic to jump to another lesson, revisit the suggested prerequisite or open the JavaScript reference in a new tab. Drafts last for one lesson. Completion resets when leaving the preview or reloading.
4. Ten lessons are available locally. Production still lists React as Coming Soon. [Verification](evidence/EVIDENCE-PACK.md#milestone-22) · [Model](docs/react-jsx-engine.md#m22-effects-lessons).

## M21 review reference

1. Start `pnpm dev` and open [Batching](http://127.0.0.1:5173/preview/react/state-updates/batching). Predict Replacement, Functional and Mixed. The results are 1, 3 and 2.
2. In [Objects and arrays](http://127.0.0.1:5173/preview/react/state-updates/cart), compare the first item reference after replacement and append. In Mistake the screen stays stale. Edit quantities from 1 to 99 in Experiment.
3. In [Parent and child renders](http://127.0.0.1:5173/preview/react/rendering/children), compare Practice and Mistake. Both show score 8, but only the latter skips Score on the second render.
4. Finish [Lifting state](http://127.0.0.1:5173/preview/react/rendering/temperature). Type 212 in Fahrenheit and check Celsius shows 100. Compare Mistake with the corrected example. The linked fields are a separate exercise seeded by the final Celsius value.
5. [M21 evidence](evidence/EVIDENCE-PACK.md#milestone-21) · [Model limits](docs/react-jsx-engine.md#m21-state-and-communication).

## M20 review reference

1. Run `pnpm dev` and start with [JSX and rendering](http://127.0.0.1:5173/preview/react/fundamentals/jsx). Step through App and Welcome. The greeting appears at commit. Try Mistake and compare the corrected braces.
2. Open [Props](http://127.0.0.1:5173/preview/react/fundamentals/props). Predict the missing score in Mistake. Retry, then compare the guided Student card.
3. Open [Variables and state](http://127.0.0.1:5173/preview/react/state-and-events/variables). Step to the first commit, click the counter twice, then rewind one frame from the end. Local stays zero. The screen should still show one before the second commit.
4. Open [Events and snapshots](http://127.0.0.1:5173/preview/react/state-and-events/snapshots). Practice starts at four. Change the increment to three in Experiment and run to the end. Expect Likes 7 / Before 4. Continue to [batching](http://127.0.0.1:5173/preview/react/state-updates/batching).
5. Guided Learn completion lasts until reload or leaving the preview. Switching lessons discards editor drafts. React stays Coming Soon in production. See [verification](evidence/EVIDENCE-PACK.md#milestone-20) and [engine notes](docs/react-jsx-engine.md#m20-foundation-lessons).

## Verified v1.0.0 baseline

- At the v1.0.0 documentation checkpoint, GitHub main and local main matched the [PR #15 merge](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/15) at `19b7a40`. The annotated [v1.0.0 tag](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v1.0.0) resolves to its first parent `efb400e` from [PR #14](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/14). All original 13 milestones are merged. Never move published tags.
- [Production](https://guruphorialabs.netlify.app/) was verified during release. [Release workflow](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52484831026). The [v1.0.0 report](https://github.com/PuneetShivaay/GuruphoriaLabs/blob/19b7a40/evidence/GuruphoriaLabs-Evidence.pdf) is historical. Keep private submission material separate. The founder handles the form manually. No submission confirmation is recorded.
- Preserve the local v1.0.0 reference archive under `evidence/private/GuruphoriaLabs-References/`. Archive future consolidated reports by release. Keep raw sessions and personal information private.

## Shipped JavaScript baseline

### Decisions to carry forward

Use **GuruphoriaLabs** as one word, the existing Guruphoria icon, blue palette, Poppins headings and Inter body. Preserve desktop, touch, light, dark, English and Hinglish support. Leave the separate Guruphoria reference repository alone. Use [BRAND.md](BRAND.md) for the reusable identity and [requirements](REQUIREMENTS.md) for the approved journeys. Keep the existing design unless the founder requests a change.

Guests start without sign-up. Both learning paths use the same lesson IDs. The 15 JavaScript lessons total an estimated 77 minutes. React and AI are informational. The catalogue derives duration and published counts from content. Guest history and submitted attempts use IndexedDB. Language and theme use localStorage. Playback resumes paused. An unsubmitted prediction selection is temporary. Required original examples grant completion once. Wrong answers, edited runs and optional practice never grant credit by themselves. Preserve the first attempt when retrying across routes.

## Code and verification

- Follow [AGENTS.md](AGENTS.md), [architecture](ARCHITECTURE.md) and [contributor checks](CONTRIBUTING.md). Use the pinned Node and pnpm versions. Run `pnpm install --frozen-lockfile` on fresh setup, then `pnpm dev --host 127.0.0.1`. Open the printed URL.
- Routes live in `src/App.tsx`. Guest storage, data validation and progress controls live in `src/features/history`. Shared catalogue, playback and predictions live in `src/features`. Shared editor, labels, diagnostics and navigation live in `src/features/learning`. JavaScript content, explanations and editor adapter live in `src/labs/javascript/lesson`. Add prediction metadata for new examples. Keep language execution inside the [bounded interpreter](docs/call-stack-engine.md). Never evaluate learner input in the browser or pass it to native test fixtures.
- Run `pnpm check` then `pnpm test:browser` with Chrome and port 4175 available. Check `git diff --check`. Record failures and rechecks. Verify both GitHub Actions jobs on the final commit.
- Use focused feat branches, meaningful commits and one review PR per milestone. Routine implementation decisions are delegated. Ask about changes to scope or teaching behaviour. Maintain this handoff, roadmap, README, brief, architecture, challenge checklist and sanitized evidence as relevant. Record Understand, Plan, Build, Test, Review, Document, Ship and Automate with actual links and outcomes. Keep raw chats, personal data and secrets private.

## Classroom handoff

Teacher Mode keeps the paused learner workspace mounted and opens a separate lesson workspace and prediction provider. Class controls live in `src/features/teacher`. See [classroom isolation](ARCHITECTURE.md#classroom-isolation). Exiting restores the original in-memory workspace. Direct classroom links use known lesson routes, example IDs and language only. Explicit saves download plain text. Refresh and navigation can discard teacher edits. Keep teacher actions out of learner persistence.

Local M9 checks passed with 83 unit tests and 46 Chrome desktop and emulated mobile cases. An automated OBS 32.1.2 Browser Source rehearsal at 1920 × 1080 verified initial masking, a single revealed line and Hinglish guidance. No stream or recording was made. M9 was approved. A live class remains outstanding.

## Guest history handoff

- Use the same origin and browser profile for resume checks. Wait for **Draft saved locally** before reloading. One automatic draft per lesson and example keeps code, mode, step, speed, version and submitted prediction. Named saves are independent. The homepage lists recent work and bookmarks.
- Dexie stores a guest profile with a revision check. A stale tab or blocked IndexedDB switches to memory with a warning. Export unsynced work before reloading. Use disposable profiles for replacement and reset tests. Keep backup files private.
- See the [merge policy](ARCHITECTURE.md#guest-backup-conflict-policy-m10). During curriculum expansion preserve existing lesson, example and question IDs and accepted answers. Version and migrate old data before renaming or removing them. The 15 current lessons each have one required example. Revisit the completion rule before authoring a lesson with multiple required examples.
- Local M10 checks passed with 87 unit tests and 56 desktop and emulated mobile Chrome cases. Mobile CI exposed a restore race. My Progress now displays settled data after the transaction finishes. All 20 repeated local recovery cases passed. Review [history tests](tests/history.spec.ts) before changing storage or introducing edited links. Links must never carry guest history.

## Curriculum and sharing handoff

- The four original lessons retain their routes and history IDs. Additional bilingual units live in `src/labs/javascript/lesson/curriculum.ts`. The catalogue orders the path, with Zero-delay timers last in Event Loop. The teacher selector uses a unique lesson key.
- Typed predictions use the same first-attempt score as selection. Old backups omit the optional typed flag. Preserve answer validation during imports.
- Test links using [curriculum browser cases](tests/curriculum.spec.ts). Previews isolate predictions, completion and drafts. Verify real hosting and long-link handling in M12. Lessons link to Guruphoria’s verified [JavaScript Course](https://www.youtube.com/playlist?list=PLdQ4nlY2CkwXzTQIgraKSwNSa1i_xm0eO). M12 loads the homepage trace and progress page on demand to reduce startup work.

- Local checks passed with 123 unit tests and 60 desktop and mobile browser cases. The final topic card adjustment passed pnpm check and 14 focused Chrome cases. Verify [PR checks](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/12/checks) on the current head before merging.

## Release verification handoff

- The founder deployed [main](https://guruphorialabs.netlify.app/) on Netlify. The baseline loads all 15 deep links on refresh. The production shell includes the verified M12 revision marker. Keep main as the production branch. Netlify generates the separate preview for each PR update.
- Production passed the four release cases on both desktop and touch Chrome, including reload and expected console output for every lesson. The full homepage footer and compact lesson strip were also visible. The [main workflow](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52484831026) passed 123 unit tests, 68 Chrome cases and 20 Linux Firefox cases.
- Follow the [runbook](docs/release-verification.md) for future deployments. Verify the deployed revision after any merge. Never move a published tag.
- Confirm remaining Netlify team credits in the account. A rollback procedure is documented. Production rollback was not exercised. Emulated mobile layouts and automated accessibility scans do not cover real devices or screen readers.

## Manual submission remains

1. The founder should verify the workshop date, exact cutoff, eligibility and permitted file types in the signed-in form. Review historical Git author contact visibility privately.
2. Use the [live site](https://guruphorialabs.netlify.app/), [public repository](https://github.com/PuneetShivaay/GuruphoriaLabs) and refreshed PDF. Retain confirmation privately and only record submission once confirmed.
3. Learner feedback and physical-device checks remain follow-up work. The v1.0.0 instructions above are historical. Follow the M29 checklist for v1.1.0.

Use the [roadmap](ROADMAP.md) for version boundaries. Workshop attendance was reported as 23 December. Confirm the exact cutoff and eligibility privately. Do not infer submission from a source tag.

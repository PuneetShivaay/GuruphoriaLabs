# GuruphoriaLabs development handoff

Updated 30 December 2026, IST. Verify GitHub branch, merges and tags before continuing.

## Where we stopped

**M18 · React state and batching · PR review.** Branch `feat/m18-react-batching` starts at [PR #20](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/20) merge `84f61ba`. Founder approved publication for [PR #21](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/21). Wait for separate merge approval. No M19 or release authorization.

1. Run `pnpm dev` and open [lesson 5](http://127.0.0.1:5173/preview/react/state-updates/batching). Use the development server. Production builds keep the React catalogue entry informational and exclude the lesson.
2. Click the preview button or use Play. Compare three replacement calls (1) with three functional increments (3). Rewind one step from the final commit and open Inspect component tree. The latest render has calculated the new count while the button still shows 0. Try another click after commit.
3. Switch to Predict and retry. In Experiment, choose four functional calls, change each `n + 1` to `n + 2`, choose Run and move to the final step (8). Check recovery, Hinglish, light and dark themes and phone widths. See [review notes](docs/react-jsx-engine.md#m18-batching-preview) and [evidence](evidence/EVIDENCE-PACK.md#milestone-18).
4. Local pnpm check passed (185 tests). The browser run passed 91/92. One JavaScript prediction case timed out during page setup and all four prediction cases passed on serial rerun.
5. Only lesson 5 is interactive. Temporary mode and example state stays in this preview. No new saved history, sharing, classroom or assessment integration. Keep the JavaScript production flow intact. M19–29 remain after approval. Next scope is effects and cleanup.

## Verified v1.0.0 baseline

- At the v1.0.0 documentation checkpoint, GitHub main and local main matched the [PR #15 merge](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/15) at `19b7a40`. The annotated [v1.0.0 tag](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v1.0.0) resolves to its first parent `efb400e` from [PR #14](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/14). All original 13 milestones are merged. Never move published tags.
- [Production](https://guruphorialabs.netlify.app/) was verified during release. [Release workflow](https://github.com/PuneetShivaay/GuruphoriaLabs/actions/runs/52484831026). The [public PDF](evidence/GuruphoriaLabs-Evidence.pdf) is on main. Keep private submission material separate. The founder handles the form manually. No submission confirmation is recorded.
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
3. Learner feedback and physical-device checks remain follow-up work. No further release tag is required for this build.

Use the [roadmap](ROADMAP.md) for version boundaries. Learner validation, workshop dates and submission cutoff remain unverified. Do not infer submission from a source tag.

# GuruphoriaLabs development handoff

Updated 29 December 2026, IST. Start here in a new conversation. Check the live branch, pull request and tag state before relying on this snapshot.

## Where we stopped

- M1–M12 are merged. [PR #13](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/13) merged at 9d4a9d4. Production and the remote v0.9.0 tag matched that revision.
- M13 is on `feat/m13-submission-review` in [PR #14](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/14). The founder approved the local footer. Stop before merging. No v1.0.0 tag or form submission yet.
- Review the [preview](https://deploy-preview-14--guruphorialabs.netlify.app/), [PDF](evidence/GuruphoriaLabs-Evidence.pdf) and [checklist](HACKATHON.md). The founder will submit manually. Do not fill, upload or submit on their behalf.
- If the founder has already merged or tagged, verify the remote and avoid duplicating work. Never move a published tag.

## Decisions to carry forward

Use **GuruphoriaLabs** as one word, the existing Guruphoria icon, blue palette, Poppins headings and Inter body. Preserve desktop, touch, light, dark, English and Hinglish support. Leave the separate Guruphoria reference repository alone. Use [BRAND.md](BRAND.md) for the reusable identity and [requirements](REQUIREMENTS.md) for the approved journeys. Keep the existing design unless the founder requests a change.

Guests start without sign-up. Both learning paths use the same lesson IDs. The 15 JavaScript lessons total an estimated 77 minutes. React and AI are informational. The catalogue derives duration and published counts from content. Guest history and submitted attempts use IndexedDB. Language and theme use localStorage. Playback resumes paused. An unsubmitted prediction selection is temporary. Required original examples grant completion once. Wrong answers, edited runs and optional practice never grant credit by themselves. Preserve the first attempt when retrying across routes.

## Code and verification

- Follow [AGENTS.md](AGENTS.md), [architecture](ARCHITECTURE.md) and [contributor checks](CONTRIBUTING.md). Use the pinned Node and pnpm versions. Run `pnpm install --frozen-lockfile` on fresh setup, then `pnpm dev --host 127.0.0.1`. Open the printed URL.
- Routes live in `src/App.tsx`. Guest storage, data validation and progress controls live in `src/features/history`. Shared catalogue, playback and predictions live in `src/features`. JavaScript content, bilingual guidance and editor live in `src/labs/javascript/lesson`. Add prediction metadata for new examples. Keep language execution inside the [bounded interpreter](docs/call-stack-engine.md). Never evaluate learner input in the browser or pass it to native test fixtures.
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
- Check the current head against the HTML revision using the release runbook. After merge, rebuild from updated main and repeat against the production origin using the merge SHA. Record the provider deploy ID and a known-good fallback before promotion. Never treat a branch preview as proof of a production update.
- Local pnpm check passed with 123 unit tests. Chrome passed 66 cases and Edge passed 18 focused cases. Windows Firefox could not launch. The workflow runs Firefox on Linux. Review both [GitHub checks](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/13/checks) and Netlify before approval.
- Confirm remaining Netlify team credits in the account. A rollback procedure is documented. Production rollback was not exercised. Emulated mobile layouts and automated accessibility scans do not cover real devices or screen readers.

## M13 review and next actions

1. Inspect [PR checks](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/14/checks), the responsive footer, lesson strip and Teacher Mode.
2. After approval and merge, verify the actual main commit, CI and Netlify production revision using the [runbook](docs/release-verification.md). Publish v1.0.0 only with authorization after those checks.
3. The founder should verify workshop dates, cutoff and evidence format in the signed-in form. The PDF documents the verified release candidate. Review historical Git author contact visibility privately. Keep form details and confirmation outside Git.
4. The founder submits manually and retains confirmation. Only mark submission complete after confirmation.

Use the [roadmap](ROADMAP.md) for version boundaries. Learner validation, workshop dates and submission cutoff remain unverified. Do not infer submission from a source tag.

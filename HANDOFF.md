# GuruphoriaLabs development handoff

Updated 29 December 2026, IST. Start here in a new conversation. Check the live branch, pull request and tag state before relying on this snapshot.

## Where we stopped

- M1–M8 are merged and tagged through [v0.5.0](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.5.0), verified at the M8 merge 13cfbdd. The brand reference [PR #9](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/9) merged at bbf146d after the release target.
- M9 Teacher Mode is on `feat/m9-teacher-mode` in [PR #10](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/10). Await founder review. See [review steps](README.md#review-teacher-mode) and [evidence](evidence/EVIDENCE-PACK.md). M10 has not started.
- If the PR remains open, address review feedback there. After approval, verified merge and authorization, tag the M9 merge v0.6.0 and verify its remote target. Branch from updated main for M10. Stop before M11 for review.
- If the founder has already merged or tagged, verify the remote and avoid duplicating work. Never move a published tag.

## Decisions to carry forward

Use **GuruphoriaLabs** as one word, the existing Guruphoria icon, blue palette, Poppins headings and Inter body. Preserve desktop, touch, light, dark, English and Hinglish support. Leave the separate Guruphoria reference repository alone. Use [BRAND.md](BRAND.md) for the reusable identity and [requirements](REQUIREMENTS.md) for the approved journeys. Keep the existing design unless the founder requests a change.

Guests start without sign-up. Both learning paths use the same lesson IDs. Four JavaScript lessons total 21 minutes. React and AI are informational. The catalogue derives duration and published counts from content. The approved expansion target is 15 total JavaScript lessons across the four priority topics. Progress and attempts are in memory. Preferences can persist. Refresh clears progress and navigation can discard edits. Required original examples grant completion once. Wrong answers, edited runs and optional practice never grant credit by themselves. Preserve the first attempt when retrying across routes.

## Code and verification

- Follow [AGENTS.md](AGENTS.md), [architecture](ARCHITECTURE.md) and [contributor checks](CONTRIBUTING.md). Use the pinned Node and pnpm versions. Run `pnpm install --frozen-lockfile` on fresh setup, then `pnpm dev --host 127.0.0.1`. Open the printed URL.
- Routes and in-memory progress live in `src/App.tsx`. Shared catalogue, playback and predictions live in `src/features`. JavaScript content, bilingual guidance and editor live in `src/labs/javascript/lesson`. Add prediction metadata for new examples. Keep language execution inside the [bounded interpreter](docs/call-stack-engine.md). Never evaluate learner input in the browser or pass it to native test fixtures.
- Run `pnpm check` then `pnpm test:browser` with Chrome and port 4175 available. Check `git diff --check`. Record failures and rechecks. Verify both GitHub Actions jobs on the final commit.
- Use focused feat branches, meaningful commits and one review PR per milestone. Routine implementation decisions are delegated. Ask about changes to scope or teaching behaviour. Maintain this handoff, roadmap, README, brief, architecture, challenge checklist and sanitized evidence as relevant. Record Understand, Plan, Build, Test, Review, Document, Ship and Automate with actual links and outcomes. Keep raw chats, personal data and secrets private.

## Classroom handoff

Teacher Mode keeps the paused learner workspace mounted and opens a separate lesson workspace and prediction provider. Class controls live in `src/features/teacher`. See [classroom isolation](ARCHITECTURE.md#classroom-isolation). Exiting restores the original in-memory workspace. Direct classroom links use known lesson routes, example IDs and language only. Explicit saves download plain text. Refresh and navigation can discard edits. Keep teacher actions out of future learner persistence.

Local M9 checks passed with 83 unit tests and 46 Chrome desktop and emulated mobile cases. An automated OBS 32.1.2 Browser Source rehearsal at 1920 × 1080 verified initial masking, a single revealed line and Hinglish guidance. No stream or recording was made. A live class and founder review remain outstanding.

## Remaining work after M9

| Milestone | Next acceptance checks |
|---|---|
| M10 · Guest history | Restore paused work, drafts, named saves, bookmarks and history. Validate backup, import, reset and teacher isolation. |
| M11 · Curriculum | Check the 3 + 4 + 4 + 4 lesson target, both paths, links and deferred prediction formats. |
| M12 · Release verification | Check correctness, accessibility, performance, hosting, deep links, release revision and rollback. |
| M13 · Submission | Verify challenge dates and rules, public access, clean setup, CI, evidence format, redaction, upload size and submission confirmation. |

Use the [roadmap](ROADMAP.md) for version boundaries. Learner validation, workshop dates, submission cutoff and public deployment remain unverified. Do not infer release or submission from a source tag.

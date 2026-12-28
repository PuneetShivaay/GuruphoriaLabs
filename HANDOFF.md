# GuruphoriaLabs development handoff

Updated 28 December 2026, IST. Start here in a new conversation. Check the live branch, pull request and tag state before relying on this snapshot.

## Where we stopped

- M1–M7 merged into main. [PR #7](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/7) merged at 7cea69a. The most recent verified source tag is [v0.4.0](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.4.0) through M6.
- [M8 review PR #8](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/8) on `feat/m8-async-await` is ready for founder review. See [review steps](README.md#review-async-functions) and [evidence](evidence/EVIDENCE-PACK.md). M9 has not started.
- If M8 remains open, address review feedback there. After founder approval, merge verification and authorization, publish an annotated v0.5.0 on the M8 merge and verify the remote target. It covers M7 and M8. Branch from updated main for M9. Stop before M10 for review.
- If the founder has already merged or tagged, verify the remote and avoid duplicating work. Never move a published tag.

## Decisions to carry forward

Use **GuruphoriaLabs** as one word, the existing Guruphoria icon, blue palette, Poppins headings and Inter body. Preserve desktop, touch, light, dark, English and Hinglish support. Leave the separate Guruphoria reference repository alone. Use the [brief](PROJECT-BRIEF.md) for identity and [requirements](REQUIREMENTS.md) for the approved journeys. Keep the existing design unless the founder requests a change.

Guests start without sign-up. Both learning paths use the same lesson IDs. Four JavaScript lessons total 21 minutes. React and AI are informational. The catalogue derives duration and published counts from content. The approved expansion target is 15 total JavaScript lessons across the four priority topics. Progress and attempts are in memory. Preferences can persist. Refresh clears progress and navigation can discard edits. Required original examples grant completion once. Wrong answers, edited runs and optional practice never grant credit by themselves. Preserve the first attempt when retrying across routes.

## Code and verification

- Follow [AGENTS.md](AGENTS.md), [architecture](ARCHITECTURE.md) and [contributor checks](CONTRIBUTING.md). Use the pinned Node and pnpm versions. Run `pnpm install --frozen-lockfile` on fresh setup, then `pnpm dev --host 127.0.0.1`. Open the printed URL.
- Routes and in-memory progress live in `src/App.tsx`. Shared catalogue, playback and predictions live in `src/features`. JavaScript content, bilingual guidance and editor live in `src/labs/javascript/lesson`. Add prediction metadata for new examples. Keep language execution inside the [bounded interpreter](docs/call-stack-engine.md). Never evaluate learner input in the browser or pass it to native test fixtures.
- Run `pnpm check` then `pnpm test:browser` with Chrome and port 4175 available. Check `git diff --check`. Record failures and rechecks. Verify both GitHub Actions jobs on the final commit.
- Use focused feat branches, meaningful commits and one review PR per milestone. Routine implementation decisions are delegated. Ask about changes to scope or teaching behaviour. Maintain this handoff, roadmap, README, brief, architecture, challenge checklist and sanitized evidence as relevant. Record Understand, Plan, Build, Test, Review, Document, Ship and Automate with actual links and outcomes. Keep raw chats, personal data and secrets private.

## Remaining work after M8

| Milestone | Next acceptance checks |
|---|---|
| M9 · Teacher Mode | Separate teacher activity from learner state. Verify fullscreen, font size, keyboard playback, example switching and independent control of explanation and console visibility. Keep answers hidden across navigation. Review both languages and rehearse in OBS. |
| M10 · Guest history | Restore paused work, drafts, named saves, bookmarks and history. Validate backup, import, reset and teacher isolation. |
| M11 · Curriculum | Check the 3 + 4 + 4 + 4 lesson target, both paths, links and deferred prediction formats. |
| M12 · Release verification | Check correctness, accessibility, performance, hosting, deep links, release revision and rollback. |
| M13 · Submission | Verify challenge dates and rules, public access, clean setup, CI, evidence format, redaction, upload size and submission confirmation. |

Use the [roadmap](ROADMAP.md) for version boundaries. Learner validation, workshop dates, submission cutoff and public deployment remain unverified. Do not infer release or submission from a source tag.

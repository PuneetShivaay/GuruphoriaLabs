# Working on GuruphoriaLabs

Start returning sessions with [HANDOFF.md](HANDOFF.md). Verify the branch, merge and tag status against GitHub. Refresh the handoff at each milestone review.

Read the [roadmap](ROADMAP.md), [requirements](REQUIREMENTS.md) and [architecture](ARCHITECTURE.md) before changing the application. Work within the authorized milestone. Stop at its review and present results, risks and outstanding decisions to the founder.

- Use the pinned Node and pnpm versions. Keep the lockfile in sync. Follow [contributor checks](CONTRIBUTING.md).
- Keep TypeScript strict. Test observable behaviour alongside changes. Keep lab execution rules out of React views and the shared learning platform.
- Never execute arbitrary learner input as JavaScript. Validate imported data and links before use. Keep teacher activity separate from learner progress.
- Use [BRAND.md](BRAND.md) for the Guruphoria identity and GuruphoriaLabs naming. Leave the separate parent repository untouched.
- Use focused feature branches, meaningful commits and pull requests. Run `pnpm check` before review. Report any skipped or failed checks explicitly.
- Update [evidence](evidence/EVIDENCE-PACK.md) with observed outcomes and references. Keep raw sessions, personal information, credentials and employer data out of commits.

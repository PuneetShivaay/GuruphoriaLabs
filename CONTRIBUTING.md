# Contributing to GuruphoriaLabs

Keep temporary checkouts outside this repository so test discovery counts only the working tree. Keep private evidence materials out of version control. Follow the [release runbook](docs/release-verification.md) before promotion.

Start with the [local setup](README.md#local-setup). Use a focused feature branch and link it to one [milestone](ROADMAP.md). Add tests beside the behaviour they verify. Use `pnpm add` for runtime packages or `pnpm add -D` for tooling and commit the resulting lockfile.

## Verification

Run `pnpm check` before requesting review. To diagnose a failure, run each step separately.

| Command | What it verifies |
|---|---|
| `pnpm format:check` | Prettier formatting for supported source and configuration files. Use `pnpm format` to apply fixes and inspect the diff. |
| `pnpm lint` | ESLint rules with zero warnings allowed |
| `pnpm typecheck` | Strict TypeScript checks without emitting files |
| `pnpm test` | Vitest tests in a single run |
| `pnpm build` | Type safety and a production Vite bundle in `dist/` |
| `pnpm test:browser` | Separate Playwright checks after the build. Requires Google Chrome and a free local port 4175. |

The [quality workflow](.github/workflows/ci.yml) installs from the frozen lockfile on Linux and runs these checks on pull requests to main and pushes to main or feat branches. For navigation changes, run `pnpm check` followed by `pnpm test:browser` locally. If the lockfile check fails, reconcile dependency changes locally before committing.

## Review

Review `git diff --cached` for sensitive data and accidental outputs. Use a descriptive commit subject such as `test: verify nested calls restore the previous frame`. Explain why the change matters in the body.

Summarize learner impact, observed checks, limitations and evidence links in the pull request. Record feedback and rechecks before merging. Keep private material outside the repository. No release tag is due until the corresponding roadmap milestones are complete.

# GuruphoriaLabs release verification

Use [the evidence pack](../evidence/EVIDENCE-PACK.md) for observed results. Treat public access, deployed revision and the actual team allowance as open gates until checked on the intended site.

## Verified baseline

The [M28 report](../evidence/EVIDENCE-PACK.md#milestone-28) verifies the PR #24 merge at 0398e3e. Before tagging v1.1.0, repeat the six remote checks against the new main revision after PR #25. Confirm that all 25 lesson routes resolve, that history links have hover padding and that the uploaded PDF matches the repository copy.

## Build and identify the candidate

1. Use a clean Git checkout of the review branch. Record `git rev-parse HEAD` and require empty `git status --porcelain`. Use Node 24.19.0 and pnpm 11.25.0. Run `pnpm install --frozen-lockfile`, `pnpm check`, then `pnpm test:browser`. Local Chrome uses port 4175. Rebuild after switching revisions.
2. [Vite](../vite.config.ts) embeds the full Git revision in the HTML meta element named `release-revision`. Netlify supplies COMMIT_REF. A local build uses Git HEAD. A hash identifies the checkout only. Uncommitted changes or a manually overridden variable invalidate provenance.
3. The [release suite](../tests/release.spec.ts) checks the homepage, revision, initial script requests and each lesson URL in fresh browser contexts. All 25 lessons must load directly and survive refresh. The 15 JavaScript lessons must finish with their authored console output. The ten React lessons must run to completion, restore the paused batching step after Teacher Mode and persist a separate completion total in a fresh profile. The tests only write disposable browser storage. [Accessibility checks](../tests/accessibility.spec.ts) cover representative pages and automated WCAG 2.0 and 2.1 A/AA rules. Also verify keyboard navigation, focus, zoom, screen reader output, colour and touch on actual devices before making accessibility claims.
4. For additional local browser runs use `pnpm exec playwright install firefox` once, then set LAB_BROWSER to `firefox` or `msedge` in a separate shell. Run `pnpm test:browser tests/release.spec.ts tests/platform.spec.ts tests/catalogue.spec.ts tests/curriculum.spec.ts`. Edge must already be installed. Mobile projects emulate a 360 × 800 touch viewport.

## Netlify preview

Use a separate GuruphoriaLabs site connected to this repository. Leave the Guruphoria parent site unchanged. Confirm the project root, preview branch, locked pnpm installation, Node version from .node-version, build command `pnpm build` and publish directory `dist`. [Netlify configuration](../netlify.toml) caches hashed assets. [The rewrite](../public/_redirects) serves index.html for SPA paths. Do not apply immutable caching to the shell. No application secrets or backend are required.

Netlify’s [credit-based Free plan](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) lists 300 credits per month with a hard limit. The [pricing calculator](https://www.netlify.com/pricing/) lists 15 credits per production deployment, 20 per GB of bandwidth and 2 per 10,000 web requests. Check the actual team plan, current usage, other projects and visibility in the dashboard before publishing. Legacy plans may differ. Keep the ₹0 target and avoid paid changes.

In a new PowerShell window, from a clean checkout matching the intended preview, run the following. Enter the public HTTPS origin without a trailing slash or access tokens.

```powershell
$env:RELEASE_URL = Read-Host "GuruphoriaLabs preview origin"
$env:RELEASE_SHA = git rev-parse HEAD
pnpm test:browser tests/release.spec.ts
```

This mode disables the local server and limits the run to the release suite. Compare the returned revision to the intended Git commit and the provider’s deploy log. Check a direct Teacher Mode link and a synthetic edited fragment in a private window. Confirm the logo, fonts and editor load without login. Record the URL, deploy ID, hash, time zone and results. Do not publish real drafts, backups or authenticated links. Repeat against the merged revision after an authorized deployment.

## Rollback

1. Before changing production, record the last successful verified deploy ID, permalink, revision and browser checks. If there is no known-good previous deployment, hold publication until a tested fallback exists.
2. On a blocking regression stop promotion. With release authorization, use Netlify’s [rollback controls](https://docs.netlify.com/deploy/manage-deploys/manage-deploys-overview/) to select the known-good deploy and **Publish Deploy**. Lock the published deploy while correcting the branch to prevent automatic replacement. Do not move Git tags.
3. Verify the restored revision and repeat the direct URL and browser checks using its matching checkout. For older builds without the marker, verify the provider commit and manually test paths and reloads. Preserve local learning data. Check storage compatibility before any downgrade.
4. Record the incident and recovered revision. Fix or revert through a reviewed PR. Unlock only when the corrected preview passes and promotion is authorized.

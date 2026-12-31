# GuruphoriaLabs v1.1.0 release notes

**Candidate for founder review · 31 December 2026 IST**

[Live site](https://guruphorialabs.netlify.app/) · [Evidence PDF](../evidence/GuruphoriaLabs-Evidence.pdf) · [Submission guide](../HACKATHON.md)

## Changes since v1.0.0

- The [React Lab](https://guruphorialabs.netlify.app/labs/react) adds ten lessons in five topics. Compare batched replacements with functional updates, follow props through a component tree and inspect effect cleanup.
- The [catalogue](https://guruphorialabs.netlify.app/labs) searches 25 lessons. Follow a path or open a topic directly. Existing JavaScript routes remain stable. Earlier React lesson preview links redirect to public lessons.
- Learn, Predict and Experiment share playback controls. Teacher Mode pauses personal work and opens a separate demonstration with selective reveals and presentation controls.
- The [progress page](https://guruphorialabs.netlify.app/progress) tracks labs separately and together. Drafts, saved experiments and bookmarks belong to this browser profile and origin. Export a private backup before clearing data or moving to another device.
- Version 2 backups include both labs. Importing a legacy JavaScript backup preserves React data. Merge keeps local preferences and recovers divergent React drafts as named copies. Inspect the preview before choosing Replace.
- Shared React code opens separately. Run it explicitly and choose Save as Mine to keep a copy. Links contain readable code. Never share sensitive information. Use the file option for longer examples.

## Supported execution

The [JavaScript simulator](call-stack-engine.md) interprets lesson-specific syntax for functions, scope, queues, Promises and async examples. The [React worker](react-jsx-engine.md) models supported JSX, state, events and effects. It caps input at 20,000 characters, execution at 4,000 steps and replay at 100 clicks. These teaching models do not support arbitrary packages, browser APIs or a complete React runtime. Use the authored examples as starting points.

## Verification and publication

[PR #24](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/24) is deployed at `0398e3e`. [M28](../evidence/EVIDENCE-PACK.md#milestone-28) verified the public routes and recorded the CI selector correction. Local commit `18fb6e6` also improves hover spacing for recent lessons and bookmarks. The corrected tests and this report await PR #25.

After approval, run the [release checks](release-verification.md) against the merged main revision. Require green CI and a matching live revision before tagging v1.1.0. Keep the v1.0.0 tag unchanged. If deployment fails, restore the last verified Netlify deployment and investigate before tagging. The founder handles the form manually.

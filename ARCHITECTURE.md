# GuruphoriaLabs technical architecture

**v1.1.0 candidate** · The registry publishes JavaScript and React. The React catalogue supplies lightweight lesson metadata. The course loads on demand and guest history stores revision-checked lab records with a shared backup envelope. [Release notes](docs/release-1.1.md)

## React Lab architecture

Section 7 · All 24 decisions approved for v1.1.0, M14 and M15 merged. M16 merged. [M17 state and rendering](docs/react-jsx-engine.md#m17-state-and-rendering) merged in [PR #19](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/19). M18 batching merged in [PR #21](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/21). The [M19 lifecycle engine](docs/react-jsx-engine.md#m19-effects-and-cleanup) merged in [PR #22](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/22). The worker owns resource lifetimes, dependency comparisons and cleanup ordering. The [M20 previews](docs/react-jsx-engine.md#m20-foundation-lessons) project scalar props, locals and state from render events. Only a commit changes displayed output. The course route owns temporary completion for all ten lessons. Its [review state](src/labs/react/lesson/review.ts) keeps submitted prediction attempts, module scores and interview confidence independent from guided completion. Predictions use the shared grader with stable question IDs. Incomplete responses stay in the active view. [Effects lessons](docs/react-jsx-engine.md#m22-effects-lessons) project the most recent worker resource snapshot through the selected frame and use the final virtual title or interval count for predictions. The [M21 cart model](docs/react-jsx-engine.md#m21-state-and-communication) matches three complete templates inside the worker. Only numeric quantities vary. General array execution remains disabled. No learner callback runs in a view. [M24 experiments](docs/react-jsx-engine.md#m24-experiment-workflow) use the same bounded worker for comparisons and replay. The shared Dexie database adds an experiments table at version 2 without changing the JavaScript profiles table. The [M25 classroom](docs/react-jsx-engine.md#m25-classroom) reuses the shared teaching shell with a separate worker and playback state. The pinned qrcode.react 4.2.0 dependency renders share links locally as SVG without a QR service. See [requirements](docs/react-lab.md) and [release sequence](ROADMAP.md#react-lab-roadmap).

| Decision | Engineering constraint |
|---|---|
| 1. Platform | One modular application. Keep execution rules inside each lab. |
| 2. Stack | Retain pinned Node and pnpm, React, strict TypeScript, Vite, Router, CodeMirror, Dexie, Zod, Vitest, Playwright, Actions and Netlify. Justify additions. |
| 3. Execution | Parse, validate and interpret a bounded educational subset in the browser. Never execute learner text as native code. |
| 4. Reuse | Share verified expression, scope, location, diagnostics and limit utilities selectively. Keep JS and React engines independent. |
| 5. Syntax | Evaluate JSX parsers at M16. Allow functional and nested components, props, children, conditions, bounded lists, handlers, arrows, destructuring, spread, functional updates, useState, useEffect and selected memo examples. Defer classes, TSX, custom hooks and server components. |
| 6. Fidelity | Model identity, snapshots, batching, queues, render, commit, dependencies and cleanup. Label educational approximations including Strict Mode. Exclude Fiber scheduling. |
| 7. Correctness | Compare observable outcomes with trusted developer-authored React fixtures only. Cover replacement and functional updates, mutation, rerenders, cleanup order and unmount. |
| 8. Processing | Run React parsing and simulation in a cancellable worker behind a typed interface. Measure message overhead and recover stalled jobs. Keep current JS processing until justified. |
| 9. Events | Emit ordered events and snapshots with source locations. Learning, prediction, replay, comparisons and classroom views consume the same trace. |
| 10. Replay | Persist source, configuration, versions and ordered interactions. Bound checkpoints and regenerate transient snapshots. Flag incompatible replay explicitly. |
| 11. Registry | Declare supported modes and visualizations per lab. Load catalogue metadata independently of engines. |
| 12. Content | Validate stable IDs, references, objectives, module, prerequisites, difficulty, duration, examples, mistakes, questions, prompts, checkpoints, translations and credit rules. |
| 13. State | Assign separate owners for preferences, history, execution, playback, editor, teacher and preview. Use typed React interfaces and independently testable engine logic. |
| 14. Persistence | Version one IndexedDB database with separate records for profiles, progress, attempts, assessments, saves, bookmarks, sessions, teaching and migrations. Retain preference compatibility. Test upgrades, rollback and recovery with v1 backups. |
| 15. Boundaries | Explicitly allow operations. Block dynamic evaluation, imports, external scripts, direct DOM, unsafe HTML, network, storage, files and unrestricted browser APIs. Virtualize timers and titles. Limit steps, depth, recursion, elements, source and history independently of the worker. |
| 16. Loading | Load engines, editors, teaching and advanced visualization on demand. Set budgets from measured startup, lesson load, interaction latency, cancellation, playback, memory and mobile performance. |
| 17. Recovery | Distinguish syntax, unsupported features, learning mistakes, limits, worker errors, storage failures and invalid links. Preserve source, isolate faults and offer actionable recovery. |
| 18. Language | Localize guidance, diagnostics, prompts, feedback and accessible descriptions. Share identifiers, source, answers and scoring rules. |
| 19. Verification | Test parser boundaries, semantics, fixture comparisons, replay, content, answer masking, imports, migration, teacher isolation, accessibility, responsive browsers, performance and JS regressions. |
| 20. Migration | Baseline first. Extract and verify one capability at a time. Preserve JS routes, IDs, progress, drafts, attempts, bookmarks, links, preferences and teacher workflows. |
| 21. Services | Keep persistence replaceable. Use local services only and target ₹0 monthly within hosting allowances. |
| 22. Versions | Track application, lab, engine, curriculum, database, backup and link compatibility independently. Explain changed semantics before replay. |
| 23. Delivery | Keep incomplete capabilities unavailable publicly. Verify focused milestone branches, previews where available, production revisions and authorized release tags. |
| 24. Records | Maintain decision rationale, alternatives, trade-offs, supported semantics, contributor guidance, evidence and version archives. |

**Provisional limits for measurement.** Evaluate 100 interactions per session, 500 learner saves, 250 teacher saves, 50 playlists of 100 items, 10,000 prediction attempts, 2,000 assessment attempts and 20,000 React source characters. Preserve existing JS limits. Never silently discard named work.

### M15 shared learning infrastructure

Use the [learning components](src/features/learning) inside a lazy lesson route. The consuming lab imports the shared workbench stylesheet and adds subject-specific panels. Preserve the existing Guruphoria palette, typography, breakpoints and keyboard focus behaviour.

- Provide stable lesson and example IDs, localized titles, a URL and ordered examples using [learning options](src/features/learning/options.ts). Example selection falls back to the first authored entry for unknown IDs. The mode selector accepts a subset. Keep the persisted mode names and speed options synchronized with validation.
- The playback hook owns timeline length, index, speed and transport actions. [Controls](src/features/playback/Controls.tsx) expose the current step as slider value text. Each lab decides which steps exist and when to reset or mask results.
- Lazy-load a lab editor adapter. Supply a stable CodeMirror syntax extension and edit callback, accessible name, initial source and active line to [SourceEditor](src/features/learning/SourceEditor.tsx). [Guidance](src/features/learning/Guidance.tsx) announces a diagnostic instead of revealing the normal explanation. The lab validates and interprets input.
- [Classroom](src/features/teacher/Classroom.tsx) receives the lab catalogue and rendering callbacks. Entering from a lesson keeps learner state mounted and hidden. A direct teaching URL mounts only the teacher session. Teacher predictions have their own provider. The lab pauses playback before entering and excludes classroom and preview activity from guest storage.
- JavaScript owns its editor language, fixture data, share parsing, prediction questions, completion conditions, queue and stack visuals, and simulation. Guest record validation remains tied to the published JavaScript catalogue until multi-lab history work. No schema migration in M15.

### M14 implementation boundary

[Registration](src/labs/registry.ts) associates a stable lowercase lab ID with a display name and publication state. Published entries declare their learning modes and visualizations. Only published entries can supply a lab path. Duplicate IDs and path separators fail at registration. The metadata module imports no runtime curriculum or simulation code. Lookup returns false for unknown and upcoming capabilities.

To announce another lab, add one upcoming entry with a unique ID, name, level, icon, size, concepts and localized description. Keep lab IDs out of shared rendering conditions. Use descriptive variable names and keep curriculum ordering in the owning lab. Publishing a working lab also requires its routes, content, engine and tests.

The existing route, lesson and history consumers use the JavaScript path and [ordered lesson list](src/labs/javascript/catalogue.ts) through their existing exports. Keep the event-loop lesson order and v1 IDs stable. Review every [compatibility snapshot](src/features/catalogue/__snapshots__/compatibility.test.ts.snap) difference against old links and backups before accepting changes. Multi-lab routing, shared lesson controls and database changes remain outside M14.

## JavaScript release architecture

Approved on 28 December 2026. The first interactive lesson uses the React toolchain and quality workflow. The deployment target is a separate Netlify static site. Verify its revision and quotas at release.

[Production](https://guruphorialabs.netlify.app/) passed the release suite at v0.9.0. The shared footer uses route matching to keep lesson pages compact. Teacher Mode hides site navigation and the footer. External web links isolate the opener and internal navigation uses React Router.

## Decision record

| Choice | Decision | Reason and constraint |
|---|---|---|
| 1A | React + Vite, using TypeScript | Run learning interactions in the browser. Serve direct lesson routes on refresh. |
| 2A | Modular monolith | One repository and deployment. Keep lab rules independent of platform features. |
| 3B | CodeMirror 6 | Load the editor when needed. Verify mobile editing, keyboard navigation and source highlighting. |
| 4A | Custom deterministic simulator | Reconstruct any step from the same trace. Explicitly limit the supported language. |
| 5A | IndexedDB through Dexie | Keep guest work local. Plan schema migrations, backups and recovery. |
| 6A | Structured lesson files | Let mentors add examples using existing capabilities without editing the engine. |
| 7A | Netlify preferred | Verify current quotas, routing and deployment settings before release. |
| 8A | Feature branches and pull requests | Review focused changes and automated checks before merging to main. |
| 9A | pnpm | Pin the tool version at setup and commit the lockfile for reproducible installs. |
| 10A | ₹0 monthly operating target | No required paid services, hosted database or runtime AI. Reassess before incurring costs. |

## Responsibilities

- **Application** owns routes, themes, language selection and error recovery. Load only the selected lab and its assets.
- **Learning platform** owns navigation, playback, predictions, completion, bookmarks and teacher sessions. It consumes steps without interpreting JavaScript syntax.
- **Each lab** owns its supported inputs, validation, execution rules, visualizations and assessments. New labs supply their own state and explanations while reusing navigation and playback.
- **Content** uses stable IDs for labs, modules, lessons and experiments. Record prerequisites, localized explanations, source examples, expected results, completion events, duration and optional resources. Check missing translations, duplicate IDs and broken references before publication.
- **Storage** owns persistence and migrations. Keep preferences, learner progress, attempt history, drafts and named saves separate. A future account provider can use the same learner operations.

## Execution and playback

1. Parse source and reject unsupported operations with source locations. Treat links and imported files as untrusted. Never evaluate learner source as native JavaScript.
2. Interpret the allowed subset with a virtual clock. Bound source size, execution steps, call depth and trace memory. Support cancellation and preserve the last valid draft on failure. A worker can isolate computation from rendering.
3. Generate ordered steps containing a source location, explanation key and the lab state needed for playback. Include stack, timer eligibility, tasks, microtasks, Promise results and output as applicable.
4. Derive every view from the selected step. Changing language, playback speed or motion settings leaves the trace intact. Editing invalidates the old trace. Compare trusted examples with browser results during testing.
5. Save the source, lesson and engine versions, mode and step. On resume, regenerate a compatible trace and open paused. If incompatible, retain the source, explain the change and offer a restart.

## Data and delivery

### Guest backup conflict policy (M10)

The [guest store](src/features/history/store.ts) loads the profile through Dexie before rendering. IndexedDB schema 1 keeps a revisioned guest row. One transaction checks the previous revision and writes a snapshot. Edits during a write coalesce into the next snapshot. A stale writer or unavailable database keeps the tab usable in memory and warns the learner to export before reload. Theme and language remain separate in localStorage.

Drafts are keyed by lesson and example. The latest draft opens by default. Compatible source runs through the bounded interpreter to rebuild a paused trace. Version mismatches retain source and require an explicit restart. Teacher workspaces bypass drafts, bookmarks, completion and learner attempts. A named experiment snapshots a draft and has its own ID.

The [v1 schema](src/features/history/model.ts) validates known lesson and example IDs, unique keys, submitted answers, bounded source, settings and required fields. Files are limited to 10 MiB. History supports up to 500 named saves and 10,000 attempts within the size budget. The source field permits up to 100,000 characters to preserve invalid drafts. The engine still enforces its 12,000 code-unit simulation limit. Backups contain plain text, including personal code. Import never executes source. Add explicit migrations before removing IDs, changing scoring semantics or accepting another schema version.

Preview a validated v1 file before applying it. Merge keeps this browser's preferences, active lesson drafts and local ordering of first attempts. Union completions and bookmarks. Append attempts and named saves with new record IDs only. For a repeated ID, the local record wins. Same-name saves with different IDs remain separate. Replacement requires confirmation and uses the backup in full. Resetting progress removes affected drafts, completions and attempts while preserving bookmarks and named experiments. Clearing all data also removes bookmarks, saves and preferences. Reject unknown schema versions until an explicit migration exists.

Keep teacher activity separate from learner writes except for explicit saves. If browser storage fails, preserve the active session in memory and explain that it may be lost. Validate backups and preview conflicts before merge or replacement. Share only selected source and lesson identity. Never silently include personal history.

Use focused commits explaining the change and its purpose. Each implementation pull request should link requirements, checks, review findings and evidence. Run automated checks through GitHub Actions, verify a preview, then verify the approved release in a clean browser. Document the release revision and rollback procedure.

## Implementation choices to validate

M4 loads the lesson and CodeMirror separately. [Shared playback](src/features/playback/usePlayback.ts) controls a trace index and speed. The [JavaScript lesson](src/labs/javascript/lesson/Lesson.tsx) derives the stack, output, next line and localized guidance from that position. Source changes cancel any pending simulation and invalidate playback. The guest profile records completion by stable lesson ID.

M5 adds a per-run [virtual scheduler](src/labs/javascript/engine/eventLoop.ts). Only the interpreter retains executable callback definitions and scope bindings. Snapshot consumers receive IDs, virtual deadlines, queue order and Promise results. Changing playback speed leaves the underlying simulation unchanged.

### Homepage and catalogue

The [catalogue](src/features/catalogue/catalogue.ts) joins ordered topic metadata with published lessons. Preview topics and upcoming labs contribute no minutes or completion credit. The [homepage player](src/features/catalogue/Demo.tsx) requests a trace from the same simulator as the lesson and presents selected snapshots. Its playback and completion state stay separate from lesson progress.

The app uses the latest guest draft to recommend an unfinished lesson. The recommendation falls back to the first unfinished lesson, then review. Recent activity links directly to the most recently visited example in each lesson.

### Prediction and experiment boundaries

The [JavaScript question adapter](src/labs/javascript/lesson/questions.ts) supplies choices, expected console lines and bilingual explanations for the curated examples. Keep example IDs unique across distinct questions. Reusing an example intentionally shares its history. Current ordering questions require distinct output lines. Single-line questions use authored distractors.

The [shared scoring module](src/features/prediction/scoring.ts) validates a complete selection and finds the first differing position. The guest profile retains submitted attempts across routes and reloads. Teacher submissions use a separate in-memory provider. Accuracy uses one first attempt per example. The remaining submissions count separately as retries. Predict omits the trace and guidance from the interface until submission. This is practice with client-side answers.

Experiment uses the existing bounded interpreter. Only finished edits display the comparison with the authored output. Restore the original before predicting again so the question and code agree. Edited output cannot complete a guided lesson.

### Async continuation ownership

The [interpreter](src/labs/javascript/engine/simulate.ts) owns each suspended generator and lexical frame. The [scheduler](src/labs/javascript/engine/eventLoop.ts) orders its continuation alongside Promise handlers. Only names, IDs and snapshot data cross into the interface. Seeking reads recorded steps without running a continuation again. See [supported semantics](docs/call-stack-engine.md#async-functions).

### Curriculum, predictions and shared previews (M11)

The [catalogue](src/features/catalogue/catalogue.ts) resolves a topic and lesson slug together. Path navigation, topic lists, guest records and the classroom selector reference the same published content. The four original routes and IDs remain stable. Each lesson awards completion on the finish event of its single required, unedited trace in a learner workspace.

Typed predictions reuse the question ID and first-attempt history. A typed flag permits repeated or novel lines. Check the line count and 256-character limit, then compare trimmed lines in order. Guest imports recompute the first mismatch. Older records default to choice validation.

An ordinary lesson URL resumes local work. The [share parser](src/labs/javascript/lesson/shareLink.ts) accepts a versioned, percent-encoded JSON fragment containing an example ID and optional source. Cap the fragment before decoding, reject extra fields and unknown examples, and enforce the engine source limit. Only successful edited traces enable copying. Fragments are visible to recipients and browser history. Never include guest data or credentials.

A shared preview owns its workspace and prediction provider. The regular simulator validates syntax and the allowed subset before interpreting source. Errors preserve the incoming text for correction. Preview actions bypass draft reads, writes and completion. Returning to the clean route restores the learner workspace. Mixed teacher and shared links are rejected.

### Release boundaries (M12)

The homepage loads the simulator and bilingual trace guidance on prediction submission. My Progress and the editor load on demand. Shared guest validation still runs before rendering. Keep the homepage prediction available while the simulator is unloaded.

The production build stamps the full source revision into HTML. Static assets with content hashes are cacheable across visits. Keep the HTML shell revalidatable and preserve the SPA rewrite for direct access. The [release runbook](docs/release-verification.md) distinguishes local builds, review previews and published revisions.

### Classroom isolation

Entering Teacher Mode pauses playback and keeps the learner workspace mounted and hidden. A separate workspace owns its editor, trace, settings and [prediction history](src/features/prediction/Prediction.tsx). It receives no-op visit and completion callbacks. Direct classroom links resolve only published lessons and known example IDs. An unknown example falls back to the guided example. The class language is selected locally. Exiting an in-page demonstration restores the paused learner workspace.

The [presentation hook](src/features/teacher/usePresentation.ts) handles shortcuts, explanation visibility and a limit on revealed rows. The JavaScript views omit covered rows, locals, Promise values and output comparisons. The explanation toggle also controls prediction feedback. The teaching source and error diagnostics remain visible. These are presentation controls, not access restrictions. Explicit saves download the selected source locally. The classroom never writes learner history.

M3 uses Acorn for syntax and locations, followed by explicit validation and a custom interpreter. The [engine contract](docs/call-stack-engine.md) describes cooperative cancellation and resource limits. Evaluate whether a worker is needed when measuring responsiveness during integration. Record consequential changes here with rationale and verification.

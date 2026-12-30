# React Lab · approved product requirements for v1.1.0

Approved 29 December 2026. M14 covers the shared foundation only. Sections 1–6 define the learning experience. See [Section 7](../ARCHITECTURE.md#react-lab-architecture) and [Section 8](../ROADMAP.md#react-lab-roadmap) for implementation constraints and release boundaries. Follow-up scope in the roadmap takes precedence over the full capability list below.

## 1. Product and audience

Learn the platform once. Use every lab confidently. Learners who know basic JavaScript should be able to explain React behaviour, build intuition through interaction and prepare for interviews. Support beginners through intermediate learners and instructors. Keep JavaScript Lab navigation, playback, editing and teaching conventions, [Guruphoria branding](../BRAND.md), mobile and keyboard access, both themes, English and Hinglish. Explain unfamiliar JavaScript through links to published examples. No account, backend, paid AI or cloud storage required.

## 2. Curriculum

Learn by Path follows this sequence. Learn by Topic opens the same lessons directly with prerequisite guidance and shared progress. Estimate about 95 minutes pending learner trials.

| Module | Lesson | Demonstration and learning objective |
|---|---|---|
| Fundamentals | 1. JSX and rendering | Follow a welcome component from JSX to committed output. |
| Fundamentals | 2. Props and component tree | Inspect a student card and trace values from parent to child. |
| State and events | 3. Variables and state | Compare a local variable with persistent counter state. |
| State and events | 4. Events and snapshots | Use a like button to explain what its handler reads. |
| State updates | 5. Batching | Compare three replacement updates with three functional increments. |
| State updates | 6. Objects and arrays | Repair a shopping cart mutation and inspect reference changes. |
| Rendering and communication | 7. Parent and child renders | Explain render reasons and optionally compare React.memo. |
| Rendering and communication | 8. Lifting state | Keep two temperature inputs consistent through shared state. |
| Effects | 9. Dependencies | Update a simulated document title and inspect dependency changes. |
| Effects | 10. Cleanup | Track a virtual timer through replacement and unmount. |

Each lesson has one guided example, one practice example, an intentional mistake and fix, three predictions, teacher prompts and one interview question. Each module ends with a recommended assessment. Defer deeper reconciliation and keys, refs, memoization hooks, context, reducers, custom hooks, data fetching, optimization, Suspense, transitions, actions, Fiber, scheduling and application architecture.

## 3. Simulation and visualization

- Let learners interact with a preview, inspect multiple components and trace event, queued updates, render, commit and applicable effects. Synchronize source locations and history. Expose props, state snapshots, pending updates, hook order, reference identity, render reasons, output differences, dependencies, cleanup and virtual resources.
- Offer essential, detailed and advanced explanations with lesson defaults and learner override. Label simplifications and optional Strict Mode comparisons. Use curated cases for side-by-side reasoning.
- Support manual stepping, automatic demonstration, pause, speed, rewind and replay. Branch only at a settled point after confirming replacement of future events. Keep virtual time reproducible.

## 4. Learn, Predict and Experiment

**Learn.** Keep separate sessions per example and mode when switching. Offer brief guidance with deeper explanations on demand. Allow direct interaction or demonstration. Credit completion once for meeting the original guided objectives. Practice and edited runs remain optional. Track proficiency independently.

**Predict.** Cover concepts, interactions and mistakes across 30 questions about state, output, rendering, effects, events and debugging. Support single and multiple choices, ordering, typed and boolean answers. Ask before an interaction or capture it once before asking. Mask results and indirect clues until submission. Explain the first mismatch with replay. Preserve the first attempt and subsequent retries by stable question ID.

**Experiment.** Manual Run is the default. Optional debounced automatic runs are independent of playback. Editing invalidates stale results. Restart the simulation on run, compare original and edited examples and replay compatible interactions. Explain unsupported syntax at the source location and offer explicit fixes. Only the supported React subset is available.

**Review.** Offer ten interview questions with answer reveal and self-assessment. Each of five optional assessments has two concepts, two predictions and one debugging question. Preserve first and latest scores. Recommend 80% without locking progression.

## 5. Teacher Mode and classroom use

- Open an independent teaching workspace from supported lesson, example and classroom links. Pause and restore the learner session. Teaching, recording and shared previews never update learner history, scores or recency.
- Support standard teaching, presentation and recording including OBS. Allow hidden controls, 100–200% scaling, keyboard help and disabling shortcuts. Provide bilingual prompts, authored checkpoints, individual and grouped reveals. Mask derived answers again when inputs change.
- Permit live edits with explicit Run, independent curated comparisons and temporary teaching sequences. Share portable examples by validated links, locally generated QR codes and files. Students work independently without live synchronization.
- Keep teacher saves separate. The full approved scope includes searchable resources, private notes, saved playlists, portable libraries and synchronized checkpoint comparisons. See the release split before scheduling these.

## 6. Progress, storage and sharing

**Continuity.** Use one persistent local guest identity with independent lab totals. Calculate overall completion from published lessons (15 JavaScript plus 10 React once released). Resume the most recent unfinished work in context, then suggest the next lesson. Restore paused playback from compact actions. Keep unsubmitted answers temporary. Calculate detailed statistics locally without trackers or silent uploads.

**Work preservation.** Autosave with status and allow named, searchable experiments with metadata, history and private notes. Bookmark lessons, examples and saves, extending to authored checkpoints and interviews later. Warn on stale writes and preserve conflicting work. If storage fails, warn, continue in memory and offer export. Separate progress resets from deletion of bookmarks, saves and teacher records.

**Sharing.** Support resource links and validated optional interaction histories. Retain legacy JavaScript links. Open editable isolated previews and require Save as Mine to persist. Preview included data, exclude personal notes, scores and private history, and explain that encoding provides no confidentiality. Use file fallback beyond tested link or QR limits. Compression can follow later.

**Portability.** Use validated, versioned JSON envelopes for experiments, backups, teacher resources and playlists (`.guruphoria.json`, `.guruphoria-backup.json`, `.guruphoria-teacher.json`, `.guruphoria-playlist.json`). Plain JSX export is optional. Support learner restore first, then lab-specific and advanced teacher exports. Deduplicate stable IDs, retain local drafts and preferences, preserve divergent copies and require confirmation before replacement.

**Availability.** Already-loaded lessons should continue during a network interruption. Full offline installation, optional accounts and cloud synchronization remain future work.

## Decision record

The founder approved the following selections in question order. The requirements above preserve their meaning for future sessions.

| Section | Approved responses |
|---|---|
| 1 | C C C B C B C B B |
| 2 | B B B B C B B B B B |
| 3 | C for 1–15 except 11B and 14B |
| 4 | C for 1–21 except 13B and 15B |
| 5 | C for 1–18 except 7B and 11B |
| 6 | C for 1–25 except 24B |
| 7 | C for all 24 |
| 8 | All 12 recommendations including M14–29 |

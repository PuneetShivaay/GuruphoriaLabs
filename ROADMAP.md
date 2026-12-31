# GuruphoriaLabs development roadmap

**v1.1.0 candidate** · M14–27 merged. M28 and M29 are grouped in [PR #25](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/25) for founder review. Merge and tagging remain pending. [Release notes](docs/release-1.1.md)

## React Lab roadmap

Section 8 approved 29 December 2026. [M14 merged](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/16) at `451f06d`. [M15 merged](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/17) at `9fe57d3`. [M16 merged](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/18) at `da6b65e`. [M17 merged](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/19) at `91325cc`. The shared workspace and JavaScript Event Loop pilot merged in [PR #20](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/20). M18 merged in [PR #21](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/21). M19 merged in [PR #22](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/22). M20 was approved and committed locally as `f9ca074`. M21 was approved and committed locally as `58f94b5`. M22 was approved and committed locally as `0cfd793`. M23 was approved and committed locally as `f776a49`. M24 passed local review. M20–24 merged in [PR #23](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/23) at `3f61fe5`. M25 is in local review. M26–29 are pending. The approved PR groups are M20–24, M25–27 and M28–29. See [M25 verification](evidence/EVIDENCE-PACK.md#milestone-25). [Product scope](docs/react-lab.md) · [Architecture](ARCHITECTURE.md#react-lab-architecture) · [Handoff](HANDOFF.md)

## Visual learning framework

The founder approved the JavaScript Event Loop and React batching mockups as the shared direction on 30 December 2026 IST. The prototypes use scripted data and illustrative progress. Keep them private. Build the product with real engine traces and the existing [brand](BRAND.md).

| Order | Scope | Review criteria |
|---|---|---|
| Before M18 | Extend the M15 shared workspace | On desktop, show curriculum and progress, a central visualization, and a step guide with highlighted code. On mobile, prioritize the diagram and controls with accessible code and guidance. Keep the shared layer independent of execution rules. |
| Before M18 | Pilot JavaScript Event Loop | Compare timer-only and Promise examples. Trace the stack, browser timer, task and microtask queues, and console. Verify Start → End → Promise → Timer and the timer-only variant. Preserve routes, saved progress and teacher isolation. |
| M18 | React lesson 5 | Reuse the same controls for snapshots, ordered updates, rendering and commit. Compare three replacement requests with three functional increments from zero. Learners should be able to explain why the results are 1 and 3. |
| After M18 | Extend coverage | Migrate remaining JavaScript lessons incrementally, then continue M19–29. Review each rollout locally and verify accessibility, performance and existing learning flows before release. |

### Shared acceptance criteria

- One timeline drives the diagram, code highlight, explanation and output. Support play, pause, speed, previous, next, seeking, restart and replay. Rewind must reproduce earlier states without re-running arbitrary input.
- Animate movement, insertion, removal and value changes without flashing or resetting the workspace. Provide fullscreen, keyboard controls, reduced motion and text equivalents. Default to light and retain dark mode.
- Learn explains each step. Predict conceals results across panels until the learner answers. Experiment changes one supported input at a time. Keep English and Hinglish guidance synchronized.
- Run in the browser without a new backend or cloud storage. Keep progress and preferences local to the browser profile. Clearing site data can remove them. Keep teacher sessions separate.
- Reuse navigation, playback and mode controls across labs. Each lab supplies its own trace interpretation and diagrams. Validate desktop and mobile behavior before expanding. Reassess effort after the pilot. The M18 estimate excludes this preliminary work.

## Release sequence

Target v1.1.0 as a backward-compatible addition to v1.0.0. Reserve v1.0.x for maintenance, v1.2.0 for a later major capability and v2.0.0 for major platform evolution. Checkpoint labels below are proposed v1.1.0 suffixes. Permanent tags require a significant verified release and authorization.

| Phase | M | Checkpoint | Deliverable and founder review criterion |
|---|---|---|---|
| Foundation | 14 | alpha.1 | Capture JS behaviour and performance, introduce lab registration, capabilities and compatibility safeguards. Verify routes and saved progress. |
| Foundation | 15 | alpha.2 | Extract playback, learning modes, navigation, editing, language, teaching, diagnostics and accessibility incrementally. Verify JS after each extraction. |
| Engine | 16 | alpha.3 | Evaluate JSX parsing, validate components, props, expressions and handlers. Demonstrate bounded worker execution, diagnostics and cancellation. |
| Engine | 17 | alpha.4 | Trace identity, snapshots, queues, batching, rendering and commits. Verify replacement and functional counter results against trusted React fixtures and replay. |
| Engine | 18 | alpha.5 | Teach lesson 5 end to end with preview, tree, queues, highlights, playback, both languages and basic Learn, Predict and Experiment. Resolve teaching and usability issues before expansion. |
| Engine | 19 | alpha.6 | Verify effect dependencies, cleanup, unmount, virtual resources, identity, memo and optional Strict Mode comparisons across curriculum needs. |
| Curriculum | 20 | alpha.7 | Complete lessons 1–4 with guidance, practice, mistakes, questions and prompts. Check independent beginner progression. |
| Curriculum | 21 | alpha.8 | Complete lessons 5–8 including batching refinements, immutable updates, rerenders and shared state. |
| Curriculum | 22 | beta.1 | Complete lessons 9–10. Validate all five modules, both navigation paths, prerequisites, JS links and translations. |
| Curriculum | 23 | beta.2 | Verify 30 predictions, answer masking, retries, replay, five assessments with 25 questions total, ten interview questions and proficiency. |
| Curriculum | 24 | beta.3 | Verify manual and optional automatic runs, edits, comparisons, diagnostics, fixes, recovery and saved experiments. |
| Classroom and history | 25 | beta.4 | Rehearse teaching and OBS with reveals, checkpoints, live edits, temporary sequences, shortcuts, QR links, scaling and learner isolation. |
| Classroom and history | 26 | beta.5 | Complete persistence started in earlier milestones. Verify multi-lab resume, saves, bookmarks, backup, sharing, import, migration, conflicts, recovery and teacher isolation. |
| Integration | 27 | beta.6 | Verify catalogue, discovery, search, cross-links, paths, topics, progress, branding, footer and mobile navigation across labs. |
| Integration | 28 | rc.1 | Verify JS regression, React accuracy, curriculum, execution limits, storage recovery, browsers, accessibility, themes, languages, performance, memory, teaching, sharing, build, preview and founder acceptance. |
| Release | 29 | v1.1.0 | Finalize docs, release notes, syntax limits, handoff, evidence and archive. Review final PR, verify production after merge and tag the approved revision. |

### Release scope

Require all ten lessons, both navigation paths, three learning modes, interactive preview and trace, assessments, interviews, classroom presentation and recording, guest resume, named saves, basic bookmarks, sharing, QR, backups, bilingual content, themes, accessibility, responsive behaviour and JS compatibility. Build one complete lesson early to test educational assumptions before repeating them across the curriculum.

Schedule advanced teacher libraries, persistent playlists, private teaching notes, synchronized comparisons, contextual bookmarks, advanced conflict resolution, portable teacher libraries and advanced compression for v1.1.x. Retain basic conflict protection and portable examples in v1.1.0. Lab-specific backup is secondary. Revisit full offline installation, accounts, sync, classroom administration and further labs separately.

### Effort and review policy

M18 reassessment — The [lesson 5 preview](docs/react-jsx-engine.md#m18-batching-preview) reuses the M15 workspace and M17 traces. Review whether learners can distinguish a render from a commit before expanding. Keep M19 focused on effects and cleanup. Retain the remaining phase estimates until classroom feedback is available. No classroom timing was measured.

M17 reassessment — Keep M18 as a single batching lesson. Verified scalar counters reduce uncertainty around update semantics. Budget roughly 8–14 focused hours for M18 integration, bilingual explanations, interactive controls and testing, within the original phase estimate. Validate this estimate after the first classroom walkthrough. Broader state shapes, effects and UI integration remain open risks.

Estimate 82–138 focused engineering hours across the six phases (8–14, 24–40, 20–32, 14–24, 12–20 and 4–8 respectively). Exclude review waits and unexpected scope changes. Reassess after M17 and M18 before projecting release timing.

Within each authorized milestone, resolve routine issues independently on a focused branch. Run relevant checks continuously and complete verification before release. Maintain concise handoff, decisions and sanitized eight-stage evidence. Stop for local founder review before commits or PR creation. After authorization use meaningful commits and one PR per milestone. Verify merge and wait for authorization before proceeding. Record skipped checks, failures and rechecks. Consolidate reports at release and archive by version with private records kept separate.

## JavaScript release history

On 28 December 2026, the founder approved all 13 milestones, the version plan and review at each milestone. The sequence follows the [approved architecture](ARCHITECTURE.md) and [product requirements](REQUIREMENTS.md). M1–M2 shipped as a source tag [v0.1.0](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.1.0). M3–M4 are merged and tagged [v0.2.0](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.2.0). [M5](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/5) is merged and tagged [v0.3.0](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.3.0). [M6](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/6) is merged and tagged [v0.4.0](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.4.0). [M7](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/7) is merged. [M8](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/8) is merged. The [v0.5.0 tag](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.5.0) covers M7 and M8. [M9](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/10) is merged and tagged [v0.6.0](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.6.0). [M10](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/11) merged at 76ccf01 and is tagged [v0.7.0](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.7.0). M11 delivers 15 lessons, typed predictions and edited experiment links in [PR #12](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/12). M11 merged at 006599f and is tagged [v0.8.0](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.8.0). [M12](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/13) merged at 9d4a9d4 and is verified on production as [v0.9.0](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.9.0). [PR #14](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/14) merged and [v1.0.0](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v1.0.0) was published after production verification. Manual submission and confirmation remain pending. Calendar dates depend on the verified challenge window.

## Milestone reviews

Once development begins, Codex handles routine implementation decisions within the approved scope. The founder reviews the outcome of every milestone, including milestones that share a version. Bring proposed changes to product scope or teaching behaviour to the founder for a decision.

At each review, show what works, compare results with the completion checks below, flag unresolved issues and link the relevant pull request, tests and evidence. Record feedback and follow-up work before moving to the next milestone.

## Approved version plan

| Planned version | Milestones | Outcome |
|---|---|---|
| v0.1.0 | M1–M2 | Engineering and platform foundation |
| v0.2.0 | M3–M4 | First interactive Call Stack lesson |
| v0.3.0 | M5 | Event Loop and Promise engine |
| v0.4.0 | M6 | Homepage and lab catalogue |
| v0.5.0 | M7–M8 | Experiment, Predict and async/await |
| v0.6.0 | M9 | Teacher Mode and bilingual experience |
| v0.7.0 | M10 | Guest progress management |
| v0.8.0 | M11 | Curriculum and sharing |
| v0.9.0 | M12 | Release candidate |
| v1.0.0 | M13 | First production release and challenge submission |

## Milestones and completion checks

| Order | Deliverable | Ready when |
|---|---|---|
| M1 | Foundation and automation | A fresh checkout installs with pnpm. A pull request runs type, lint, test and build checks. Setup and contributor guidance are documented. |
| M2 | Platform and navigation | Direct lesson routes, both themes, English/Hinglish and keyboard navigation work on desktop and mobile. |
| M3 | Call Stack simulator | Nested calls, returns and invalid edits have repeatable tests. A bounded run can be cancelled. |
| M4 | First complete lesson | A learner can open a structured Call Stack lesson, step forward and back, replay and finish it. Add another example without changing the engine. |
| M5 | Event Loop and Promises | Both flagship output orders match trusted browser examples. Rewind restores timers, queues and console together. |
| M6 | Homepage and catalogue | The homepage reuses the flagship trace. JavaScript opens, React and AI are informational, and an instructor can change the featured example. |
| M7 | Predict and Experiment | The demo accepts predictions before revealing answers. Ordering, multiple choice, first-error feedback, edits, validation and restore work. |
| M8 | Async/await | Tests show caller continuation, suspension and resumption in the expected order. Each of the four priority topics has a working lesson. |
| M9 | Classroom use | Review bilingual explanations, rehearse in OBS, check keyboard controls and confirm answers stay hidden until revealed. |
| M10 | Guest learning history | Restore paused work, track progress and bookmarks, save drafts and named experiments, test backups and resets, and verify teacher isolation. |
| M11 | Curriculum and sharing | Review the 3 + 4 + 4 + 4 lesson target, both learning paths and direct links. Record delivery of edited links and typed predictions separately. |
| M12 | Release verification | Resolve blocking accuracy, accessibility, performance and browser issues. Verify hosting limits, public deep links, release revision and rollback instructions. |
| M13 | Submission | Recheck public access, clean setup, CI results, redaction, evidence format and 10 MB limit. Retain submission confirmation after submission. |

## Release priorities

Validate the first lesson with learners early. Repeat the review on the flagship demonstration. Complete one working lesson in each priority topic before expanding the catalogue. Preserve testing and submission time. If time is short, discuss deferrals explicitly and record the delivered scope against the 15-lesson target. Standalone challenges and the four additional curriculum topics follow the core experience.

## Evidence throughout

For every milestone, record the learner need and decision (Understand, Plan), focused commits (Build), expected and observed outcomes (Test), issues and rechecks (Review), updated guidance (Document), release verification (Ship) and successful workflow runs (Automate) as they occur. Keep private session details out of public history. Use the [evidence pack](evidence/EVIDENCE-PACK.md) for sanitized references.

# GuruphoriaLabs development roadmap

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

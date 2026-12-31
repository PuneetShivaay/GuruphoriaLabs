# GuruphoriaLabs product requirements

**v1.1.0 candidate** · For the delivered two-lab scope, including progress, sharing and supported execution, see the release notes. Earlier milestone requirements remain as decision history. [Release notes](docs/release-1.1.md)

## Approved React Lab expansion

[Sections 1–6](docs/react-lab.md) define the approved React requirements and decision record. [Section 7](ARCHITECTURE.md#react-lab-architecture) specifies technical constraints. [Section 8](ROADMAP.md#react-lab-roadmap) governs v1.1.0 scope and follow-ups. React remains informational in v1.0.0 until release verification and approval.

## JavaScript Lab and original platform requirements

Planning decisions as of 28 December 2026. The product supports independent practice and mentor-led classes. The challenge release depends on the confirmed workshop window. These requirements describe intended behaviour, not shipped features.

## 1. Header and navigation

Default to light on every entry route regardless of device theme. Respect saved theme preferences and restore light when all settings are cleared.

- The existing Guruphoria icon and one-word GuruphoriaLabs name return home. Use primary blue for Guruphoria and accent blue for Labs.
- Offer Explore Labs, My Progress, English/Hinglish and light/dark controls on mobile and desktop. Link to Guruphoria in the header and footer. Teacher Mode belongs inside labs.
- Start automatically as a guest without registration. Explain that progress is local to the browser profile and site, can be lost when site data is cleared and does not sync automatically. Allow manual backup and restore. Keep future account linking possible.

## 2. Introduction and first visit

Use “See it. Experiment with it. Understand it.” Explain free access without sign-up. Offer Try Interactive Demo and Explore Labs. Feature one manually selected, replaceable mini-experiment where visitors predict, watch, read an explanation and can continue into the full lesson. Personalize the homepage for returning learners with a resume action when available. Offer a skippable, replayable walkthrough on first entering a lab.

## 3. Explore Labs

- Launch with JavaScript available. React and AI are informational Coming Soon entries without launch actions or release dates. Defer search and filters.
- Show the subject icon, name, description, key concepts, difficulty and availability. For published labs, derive lesson counts and duration from actual content and show personal progress. Offer Start, Continue or Revisit as appropriate.
- First visits open an overview with objectives, prerequisites, modules and suggested order. Returning learners can resume directly or open the syllabus. Shared lesson links go straight to the specified lesson.
- Every lab supports **Learn by Path** and **Learn by Topic**. Prerequisites are advisory. Both routes share progress. Labs contain modules, modules contain lessons, and lessons contain experiments and optional challenges.
- Allow lesson and experiment bookmarks. Include relevant Guruphoria classes, videos and articles when available.

## 4. Continue Learning and My Progress

The homepage summarizes active lab progress, recent lessons, bookmarks and the next recommended action. My Progress provides detailed lab and module history, completion, prediction attempts, first-attempt accuracy separate from retries, challenge results when available, saved experiments and data controls.

- Restore the last lab, lesson, experiment, modified code, step, mode and preferences. Restore playback paused. Keep automatic drafts separate from named experiments that learners can reopen, rename or delete. Preserve access to original examples.
- Complete a lesson when all required guided experiments finish. Count each completed published required lesson once and divide by the total published required lessons. Exclude optional and unpublished content. Wrong predictions never block learning. Retain previous completions when the catalogue grows.
- Recommend a starting lesson, unfinished work, the next lesson or relevant practice using learning history. Offer review or new material after completion. Defer dedicated revision lists and gamification.
- Export progress, attempts, bookmarks, drafts, named experiments and preferences. Warn that backups can contain personal code. Preview imports, support merge or confirmed replacement and plan for older backup versions. Define merge conflicts before implementation.
- Support restoring an original experiment, resetting a lesson, lab or all progress, deleting selected saves and clearing all data. Confirm destructive actions. Progress resets preserve named experiments.
- Teacher demonstrations leave learner progress, scores and the learner session unchanged. Allow explicit teacher saves and restore the learner session on exit.

## JavaScript Lab

| Priority | Learning outcome |
|---|---|
| A · Call stack | Trace nested calls, the active function and return order. |
| A · Event loop | Explain why a zero-delay timer waits and distinguish scheduling, queueing and execution. |
| A · Promises | Predict when a settled Promise handler runs relative to synchronous code and timer tasks. |
| A · Async/await | Identify where a function suspends, what continues and when it resumes. |
| B additions · Execution context, scope, hoisting and closures | Explain where bindings exist, when they become accessible and how functions retain access to outer bindings. |

The founder approved the functional scope on 28 December 2026. The full target B includes A. The hackathon target is 15 lessons across A, subject to the verified time window.

### Curriculum

| Recommended order | Lessons | Planned coverage |
|---|---:|---|
| Call Stack | 3 | Basic synchronous execution, nested calls, return order |
| Event Loop | 4 | Synchronous versus asynchronous work, setTimeout, callback scheduling, zero-delay timers |
| Promises | 4 | Resolution, microtasks, Promise versus timer, chaining |
| Async/await | 4 | Async functions, suspension at await, continuation order, combined examples |

Start the path with basic Call Stack execution. Use the [timer and Promise demonstration](PROJECT-BRIEF.md#first-lesson-and-flagship-demonstration) on the homepage and for judges. Link to relevant YouTube classes externally.

### Learning and presentation

- **Learn** guides learners through examples. Highlight the next statement. Explain what happened, why and what comes next in English and Hinglish. Preserve source code and API names across languages.
- **Experiment** validates edits, lets learners rerun and compare output, and supports drafts, named saves and original example restoration.
- **Predict** hides answers until submission. Record the prediction, reveal the trace, explain the first difference and allow retries. Prioritize output ordering and multiple choice for the challenge. Add typed answers progressively. Defer standalone Challenge Mode until the core modes work reliably.
- **Teacher Mode** works across modes with fullscreen, adjustable text, keyboard playback, restart, speed, prepared example switching, explicit saves and direct links. Independently hide explanations and console output, then reveal output step by step. Keep answers hidden during navigation until the teacher reveals them.
- **Sharing** supports lesson links first and edited experiments subject to the challenge window. Share only the selected example and edits. Warn about sensitive code, exclude learner history and validate incoming examples before simulation.

### Playback and simulation

Show only relevant views from source, console, stack, Web APIs, event loop, task queue, microtasks and Promise state/result. A single statement may produce several meaningful steps. Keep all views and explanations synchronized across Run, Play, Pause, Next, Previous, Reset, Replay and timeline jumps. Support fullscreen and speeds of 0.25×, 0.5×, 1×, 1.5× and 2×. Reset rewinds the current example. Restore Code discards edits after confirmation.

Use simulated elapsed time for multiple timers. Distinguish registration, eligibility, queueing and execution. Playback speed changes presentation only. Show simulated time explicitly and avoid implying exact browser timing.

### Editing limits

| Scope | Supported constructs or boundaries |
|---|---|
| A | Console logging, strings, numbers, booleans, basic variables, arithmetic and comparisons, function declarations, arrow functions, nested calls, returns, setTimeout, Promise.resolve, then chains and async/await |
| B expansion | Conditionals, rejection and catch, closures and bounded recursion |
| Deferred or excluded | Loops, DOM manipulation, real network calls and third-party libraries |

Simulate only supported constructs. Never run arbitrary source directly. Identify invalid or unsupported syntax at its source location and explain how to proceed. Preserve the editable draft.

### Acceptance cases

See [release evidence](evidence/EVIDENCE-PACK.md) for observed results and limitations.

1. Step into two nested calls. The inner call returns first. Stepping backward reconstructs the prior stack, console, source position and explanation.
2. The flagship example produces **Start → End → Timer**. Adding a resolved Promise produces **Start → End → Promise → Timer**. Rewind and replay at different speeds preserve both orders.
3. Pause at an await. The caller continues before the suspended function resumes. Promise handlers in a chain receive the preceding results.
4. Submit an incorrect prediction. The first difference is explained in the selected language. A successful retry preserves first-attempt accuracy.
5. Resume an edited example paused at the saved step. A teacher demonstration leaves that session and its statistics intact.
6. An unsupported edit or malformed shared example receives actionable feedback without executing it or overwriting existing work. A valid edited link reproduces the shared example in a fresh browser.

## Still to confirm

The [architecture](ARCHITECTURE.md) is approved. Confirm the event window and exact release coverage against the [roadmap](ROADMAP.md). Define the completion event for each guided experiment when authoring its content. The approved footer shows the GuruphoriaLabs identity, city, public contact, social links, lab routes, Guruphoria pages and programs on informational pages. Lessons retain the compact credit strip. Teacher Mode hides the footer. External web links open in a separate tab.

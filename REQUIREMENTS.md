# GuruphoriaLabs product requirements

Planning decisions as of 28 December 2026. The product supports independent practice and mentor-led classes. The challenge release depends on the confirmed workshop window. These requirements describe intended behaviour, not shipped features.

## 1. Header and navigation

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

The full target B includes A. Prioritize A for the hackathon. Support constrained editing of examples with clear feedback for unsupported syntax. The [project brief](PROJECT-BRIEF.md) proposes a demonstration, modes and playback controls for review.

## Still to confirm

Agree on the first lesson, editable syntax, prediction and completion behaviour for individual experiments, teacher controls and acceptance tests. Confirm the event window before committing to release scope. Detailed How It Works and footer content remain delegated, subject to the parent link requirement.

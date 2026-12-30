# GuruphoriaLabs

**Release status** · v1.0.0 includes JavaScript Lab. [React Lab](docs/react-lab.md) is planned for [v1.1.0](ROADMAP.md#react-lab-roadmap). The multi-lab foundation is merged. Shared learning infrastructure is merged. The [state and rendering engine](docs/react-jsx-engine.md#m17-state-and-rendering) merged in [PR #19](https://github.com/PuneetShivaay/GuruphoriaLabs/pull/19). The [first four lessons](docs/react-jsx-engine.md#m20-foundation-lessons), [lessons 5–8](docs/react-jsx-engine.md#m21-state-and-communication), [lessons 9–10](docs/react-jsx-engine.md#m22-effects-lessons) and [effects inspector](docs/react-jsx-engine.md#m19-effects-and-cleanup) are available only on the development server.

[Live demo](https://guruphorialabs.netlify.app/) · [Verified release](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v1.0.0) · [Codex evidence PDF](evidence/GuruphoriaLabs-Evidence.pdf)

Predict what JavaScript will print, follow each call and callback, then edit the code. Explore 15 lessons in English or Hinglish. Guests can resume in the same browser. Teachers can hide answers without changing learner history.

[Guruphoria brand guide](BRAND.md) · Reusable colours, typography, logo, voice and CSS variables.

Returning to this project? Start with the [development handoff](HANDOFF.md) for current work, approved decisions and the next review gate.

Free interactive lessons for technical learners and teachers. The first JavaScript lesson connects the [Call Stack simulator](docs/call-stack-engine.md) to an editable example with bilingual guidance.

## Release verification

Follow the [release runbook](docs/release-verification.md) for build identity, Netlify previews, all 15 deep links, accessibility, browser checks and rollback. Build from a Git checkout. Use a disposable browser profile for release checks.

## Review the homepage and catalogue

1. At `/`, choose **Try Interactive Demo**, select each line in the order you expect and choose **Check prediction**. Pause, step forward and replay. The console should show Start → End → Promise → Timer. The demo records predictions without awarding lesson credit.
2. Choose **Open full lesson**. Advance a few steps, select the GuruphoriaLabs logo and choose **Continue**. The example should reopen paused at the same step. The homepage also links to recent work and bookmarks.
3. At `/labs`, check the 15 published JavaScript lessons (77 minutes total). Start Lab opens the overview. Skip or reopen the tour, follow the recommended path or choose a topic. React and AI have no launch controls.

## Review curriculum and sharing

1. Open `/labs/javascript`. Follow the path from Basic execution through Nested calls to Return order. Open Event Loop by topic and pick any lesson. Both routes use the same saved progress.
2. In Nested calls choose **Predict** and **Type answer**. Enter Outer, Inner and Back on separate lines without quotes. Check the result, retry and reload after saving. Answer matching is case-sensitive and ignores surrounding whitespace.
3. Under **Share**, copy a lesson link to open the recipient’s regular workspace. Copy an original example to preview that example independently of their draft.
4. Edit an example to `console.log(42);`, run it and copy the edited link. Open it in a private window and step to the end. Check for 42. **Return to your lesson** leaves preview changes behind. Try a truncated link ending in `#share=%ZZ` and verify the recovery link.
5. Only share synthetic examples. Edited links expose source to anyone who obtains the URL, including through browser history. Long links may be truncated by messaging apps. Keep backups private.

## Review guest history

Use the same site, port and browser profile throughout the walkthrough. No login is required. Private windows, clearing site data and storage restrictions can remove guest work. There is no automatic sync.

1. Open Call Stack, select Return values and edit the code. Run, pause and choose a speed. Bookmark the lesson and the example. Wait for **Draft saved locally** and refresh. Verify the selected example, code, mode, speed and paused position.
2. Choose **Save experiment**, enter a name, then edit again. The automatic draft changes independently. In **My Progress**, reopen or rename the saved copy. Confirm before replacing a different draft or deleting a save.
3. Complete an original guided example and try Predict twice. Check that completion counts once and the first attempt stays separate. Enter Teacher Mode, demonstrate another example and exit. Reload and verify that learner work and scores are intact.
4. In **My Progress**, export a JSON backup and keep it private. It includes code and prediction history. Preview the file before importing. Merge retains local drafts, matching records and preferences. Replace requires confirmation. Invalid or unsupported files leave current work untouched.
5. Use a disposable browser profile for reset checks. Lesson, lab and all-progress resets keep named experiments and bookmarks. **Clear all data** also clears those copies and resets preferences. If another tab saves first, export unsynced work before reloading the older tab.

## Review Teacher Mode

1. Open any full lesson. Edit a learner example, run it, pause and note the step. Select **Teacher Mode**. The classroom opens on the original guided example with answers covered. Use the topic and example menus to choose a demonstration. Class language and text size are independent of learner settings.
2. Try the [Promise classroom](http://127.0.0.1:5173/labs/javascript/promises/resolution?teach=promise-before-timer&lang=en) with the local development server. Seek to the end. Choose **Reveal next line** four times to show Start → End → Promise → Timer. **Show output** follows the current step. **Show explanation** controls guidance and prediction feedback separately. **Hide answers** covers both. New topics, examples, mode changes and edits start covered.
3. In Predict, submit an answer and reveal feedback when ready. In Experiment, use **Save code** to download just the current source as a plain text file. Check for sensitive information before sharing it. **Copy original link** shares the prepared example and language, excluding edits, scores and playback state.
4. **Exit Teacher Mode** restores the paused learner workspace when entered from a lesson. A direct classroom link starts without an underlying learner workspace. Refreshing or leaving the page can discard in-memory work.

| Shortcut | Classroom action |
|---|---|
| Space | Play or pause |
| ← / → | Previous or next step |
| R | Restart the current trace |
| O | Reveal one more available console row |
| G | Toggle explanation |

Click the lesson heading to move focus out of the editor or a form control before using shortcuts. Use the fullscreen button and choose 100%, 125% or 150% text for projection. For OBS, add the copied link as a Browser Source at 1920 × 1080 and use **Interact**. Keep the development server running for local links. Rehearse before sharing since source code and validation errors remain visible.

## Review async functions

Open `/labs/javascript/async-await/async-functions`. Predict Loading → Caller → Ready. Step until **load pauses at await**. The script is back on top and the microtask lane shows P2 → load. Step until **load resumes**. Caller has already printed. Rewind to the pause to see only Loading again.

Choose **Await a chain** to compare a pending input with an already fulfilled one. The handler doubles 5, the async function adds 1 and its caller logs 11 before the timer. Expect Start → 11 → Timer. In Experiment, change 5 to 7 and check for 15. The optional example does not grant completion.

To change the demo, set `featuredSlug` in [catalogue.ts](src/features/catalogue/catalogue.ts) to a published topic such as `event-loop`. The demo uses its required example and links to its lesson. Update the featured output assertion in [the browser test](tests/catalogue.spec.ts) and rerun the checks before publishing.

## Review Predict and Experiment

1. On a fresh visit, try Start → End → Timer → Promise. Check the explanation for output 3 in English and Hinglish. Choose **Try again** and put Promise before Timer. My Progress should show 0/1 first attempts and 1/1 retries.
2. In the Call Stack lesson, choose **Predict**. Select one greeting and submit. Step through the trace even if your answer was wrong. Retry to hide the trace again.
3. Choose **Experiment**, change Asha to Mira and run to the end. Compare the original and edited greetings. Try an unsupported call and check that the editor keeps your code. **Restore code** requires confirmation before discarding changes.

The same example shares a score across pages. Submitted predictions, attempts and lesson progress stay in this browser when storage is available.

## Try the Call Stack lesson

Open `/labs/javascript/call-stack/basic-execution` after starting the development server. Choose Next three times. At step 4, greet runs while welcome waits. Advance once to see the return value. Choose Previous to restore the original frames. Play to the end and check the console for **Hello, Asha!**

Change Asha in the editor and choose Run. Reset rewinds the current code. Restore code asks before discarding edits. Choose the optional Return values example to see how a caller uses a result.

## Compare timers and Promises

1. Open `/labs/javascript/event-loop/zero-delay-timers`. Watch T1 become eligible and join the queue while the script is still running. The console prints Start → End → Timer.
2. Open `/labs/javascript/promises/resolution`. At step 13 the script has finished. The task queue holds T1 and the microtask queue holds the reaction from P1 to P2. Step through to see Start → End → Promise → Timer. Rewind to inspect both queues again.
3. Choose Two timers in the first lesson to see virtual time jump to 100 and 500 ms. Choose Chaining values in the second to follow 3 → 4 → 8. See the [simulation boundaries](docs/call-stack-engine.md#event-loop-and-promises) before editing.

Reaching the final step of the unmodified guided example marks this lesson complete. My Progress lists completion and drafts. Theme and language preferences use local browser storage when available.

## Local setup

Use Node.js 24.19.0 and pnpm 11.25.0. If pnpm is missing, run `npm install --global pnpm@11.25.0` with Node 24 active.

```sh
git clone https://github.com/PuneetShivaay/GuruphoriaLabs.git
cd GuruphoriaLabs
pnpm install --frozen-lockfile
pnpm check
pnpm dev
```

For an unmerged pull request, switch to its branch before installing. Open the local URL printed by Vite. No credentials or environment files are required. To inspect the production bundle, run `pnpm build` followed by `pnpm preview`.

See [contributor instructions](CONTRIBUTING.md) and [agent guidance](AGENTS.md) for verification and review.

## Project documents

- [Project brief](PROJECT-BRIEF.md) covers product scope, costs and milestones.
- [Technical architecture](ARCHITECTURE.md) records the ten approved decisions and module responsibilities.
- [Approved roadmap](ROADMAP.md) maps 13 milestones to 10 planned versions and defines the review after each milestone.
- [Product requirements](REQUIREMENTS.md) records approved learner journeys, the JavaScript curriculum and open decisions.
- [Challenge checklist](HACKATHON.md) tracks the submission requirements.
- [Lifecycle evidence](evidence/EVIDENCE-PACK.md) tracks work completed with Codex.

GuruphoriaLabs is an independent project for the GeeksforGeeks × OpenAI Build with Codex One-Month Challenge. It follows [Guruphoria’s](https://guruphoria.netlify.app/) existing visual identity.

## Early concepts

These images predate the final naming and branding decisions. They illustrate possible learning interactions. The old wordmark, colours and typography are superseded.

[Homepage](design/homepage.png) · [JavaScript Lab](design/javascript-lab.png)

These are static design proposals. The Live badge represents the intended launch state. Remove Open lab actions from unavailable cards. In the lesson, highlight the next line and keep timer status distinct from the queued callback. The predicted console order is Start, End, Timer.

The [JavaScript Lab requirements](REQUIREMENTS.md#javascript-lab) target 15 lessons across call stack, event loop, Promises and async/await. Start learning with Call Stack. The homepage demo pairs a zero-delay timer with a Promise. The broader curriculum adds execution context, scope, hoisting and closures. The challenge window remains unconfirmed.

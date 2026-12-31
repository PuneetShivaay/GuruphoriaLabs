# React Lab · controlled JSX execution

M17 extends the M16 engine with scalar state and replay. React remains Coming Soon in the catalogue. M18 introduces a development preview. The JavaScript Lab and guest storage formats are unchanged.

## M19 effects and cleanup

Run `pnpm dev` and open [/preview/react/effects](http://127.0.0.1:5173/preview/react/effects). This development inspector replays one fixed example in the worker. It shows lifecycle events only. The initial mount is followed by an unrelated parent update, a count change and final unmount.

| Try | Observe |
|---|---|
| Default [count] | Setup shows Count 0. The parent update skips the effect. Cleanup shows Closed 0 before the next setup shows Count 1. Last cleanup leaves zero intervals. |
| Empty list | Both updates skip the effect. Cleanup still sees the original 0. |
| No list | Each committed Display render replaces the interval. React.memo skips the unrelated render when props are equal. |
| Strict Mode | Fresh mounts repeat setup after a cleanup pass. Turn off Cleanup with [count] and three virtual handles remain after unmount. |
| Rewind | Title, dependency values, resources and highlighted source return to the selected event. |

The [compiler](../src/labs/react/engine/effectSyntax.ts) accepts top-level useEffect calls inside components with a synchronous arrow block, optional inline scalar dependency list, and optional returned cleanup arrow. Supported actions are assigning a virtual document.title, declaring one interval with an empty callback and integer delay, and clearing that same handle in cleanup. The syntax is deliberately narrow. There is no browser access, clock advancement, timer callback execution or state update inside effects.

The [runtime](../src/labs/react/engine/effects.ts) tracks slots by component identity and effect declaration order. It compares dependency values with Object.is, retains the original cleanup environment on stable inputs, cleans up removed instances, and flushes changed cleanups before new setups after commit. Interval IDs and titles belong to one run. An omitted cleanup leaves a visible simulated leak only in that trace. The optional unmount flag appends teardown after the final interaction. The returned root is the last committed preview before teardown.

Memo comparisons support memo or React.memo around one arrow component with shallow prop comparison. Own state updates remain active. The strictEffects flag demonstrates the extra mount effect cycle only. It does not model double rendering, DOM refs, scheduling or every Strict Mode behavior. The fixed React oracle in [browser verification](../tests/react-worker.spec.ts) compares observable setup and cleanup order for two clicks and root unmount. Learner code never enters the oracle.

## M18 batching preview

Run `pnpm dev` and open `/labs/react/state-updates/batching`. The public route loads [lesson 5](../src/labs/react/lesson/BatchingLesson.tsx) on demand. The lesson accepts one numeric count in App and a button with text. The worker validates JSX and returns a bounded trace. No learner HTML, attributes or event handlers are mounted in the browser.

- Learn starts at the first commit. Click the preview or play the trace. Each call queues one update. The [diagram](../src/labs/react/lesson/BatchDiagram.tsx) uses [only the visible trace prefix](../src/labs/react/lesson/batching.ts) for state and output. Expand the tree to inspect the last render before the button changes. Rewind and replay keep the same interactions. Another click at the end extends the history.
- Predict asks for the first click result and masks state, preview, timeline and line highlights until a choice. Retry conceals the result again.
- Experiment offers two, three or four updates. Edit the supported JSX, run explicitly and inspect the result. For a useful mistake, use three snapshot replacements when the intended increase is three. Switch to functional increments and explain the difference.
- The original replacement walkthrough earns one temporary completion. Practice, predictions and edits stay isolated from JavaScript history. Future lessons are informational. Leave the route or refresh to clear the session. The queue is an educational model of observable behavior, excluding React scheduling internals.

## Local review

Use the pinned Node and pnpm versions in the repository root.

1. Run `pnpm exec vitest run src/labs/react --reporter=verbose`. Inspect [interpreter examples](../src/labs/react/engine/interpret.test.ts) and [worker failure tests](../src/labs/react/engine/client.test.ts).
2. Run `pnpm build`, then `pnpm exec playwright test tests/react-worker.spec.ts --workers=2` with Chrome installed and port 4175 free. The [browser harness](../tests/react-worker.spec.ts) builds the worker in memory. It intercepts requests only on its test page. It checks cancellation, rejection of a network call, a successful subsequent interaction and two independent comparisons with real React.
3. Open the existing catalogue locally and verify that only JavaScript launches. The test harness is excluded from the deployed app.

The main fixture passes the name Asha and nested children into a card. Its action receives a callback that captures six points. The preview contains an enabled button with ID 0. Requesting click 0 yields the diagnostic value 7. This value helps verify expression handling. React ignores handler return values for rendering. No state update, re-render or learner credit follows from the click.

## M17 state and rendering

For a focused local review, run `pnpm exec vitest run src/labs/react/engine/state.test.ts --reporter=verbose`. The [state cases](../src/labs/react/engine/state.test.ts) include mixed updates, separate counters, remounts and replay. The [browser test](../tests/react-worker.spec.ts) compares visible values with a [fixed React component](../tests/trusted-counter.ts). The native fixture takes only a boolean selecting a known example. Learner text stays in the worker.

| Three updates in one click | Values applied on the first click | Initial, first and second committed values |
|---|---|---|
| Each calls `setCount(count + 1)` | 1, 1, 1 | 0 → 1 → 2 |
| Each calls `setCount(previous => previous + 1)` | 1, 2, 3 | 0 → 3 → 6 |

Each handler captures the state of its render. A replacement reads that snapshot. A functional updater receives the accumulated value when the queue drains. For example, replacing with 5, incrementing and replacing with 42 produces one new commit of 42. Returning the original values records an unchanged event and skips a redundant preview commit.

### Reading the trace

- Declare state at component scope with `const [count, setCount] = useState(0)`. Use scalar initial values, a direct setter call or a block of setter calls in an arrow handler. Updaters must accept one named argument and return a supported expression. Handlers can travel through props. Updates in one handler target its declaring component.
- The worker first records render snapshots and a committed preview. Each click records an event, all queue entries in source order, then each applied before/after pair. A changed batch renders the affected subtree and commits the next preview. Source positions are one-based. Trace events are educational checkpoints. Internal operation counts, React scheduling and Fiber details are separate concerns.
- The identity path includes ancestor types, host elements, child positions and component names. Unmounted instances lose their state. Unaffected siblings reuse their previous output. Keys, dynamic lists and concurrent scheduling remain outside this model. See M19 above for the supported memo and Strict Mode comparisons.
- Pass `clicks: [0, 0]` to run two clicks. Each ID addresses the enabled buttons in that commit. Pass a shorter prefix to replay a settled point or append a different ID to explore a branch. Never combine click and clicks. Preserve the same source for replay and stop if the requested button is missing.
- The existing operation and output budgets span the entire run. Replay additionally allows at most 100 clicks and 500,000 cumulative JSON characters across trace events. A smaller limit may stop a complex lesson first. The trace stays in memory. No guest data format changes.

## Execution contract

- Use [runExample](../src/labs/react/engine/client.ts) with source, an optional zero-based click ID or ordered clicks array and an optional AbortSignal. Preview and click requests each start from the supplied source. Click IDs are valid only for the same source and follow enabled buttons in output order. Each request gets a fresh disposable module worker. Cancellation terminates it even during parsing. The next run starts cleanly.
- [Compile](../src/labs/react/engine/compile.ts) parses with Babel JSX and converts an explicit set of syntax nodes into data operations. It visits unused declarations, both conditional branches and event bodies. Babel's typed JSX syntax tree and source positions fit this requirement. The existing Acorn interpreter describes JavaScript lessons and has no JSX node model. Both Babel dependencies were already transitive and are now explicitly pinned. No Babel transform or generated code is executed.
- [Interpret](../src/labs/react/engine/interpret.ts) uses local maps for bindings, props and captured handler values. Only the worker and trusted tests call this module directly. Return values contain plain preview data or a categorized diagnostic with one-based line and column. The worker sends no functions, parser tree or environment. No DOM mutation, native learner code execution, network access or persistence is provided by the language.
- Future views must treat strings as text, map only explicitly supported attributes and route interactions through the engine. Never insert raw HTML or forward untrusted props wholesale. Display source locations where available and preserve the editor on errors. Diagnostic messages at this internal checkpoint are English. Localization belongs in the learner-facing integration.

## Supported subset

Define a top-level App function or const arrow. A named default function export for App is accepted. Components may render other declared components. Allow one props parameter or simple object destructuring with aliases, local const declarations, one final return, JSX text, children, direct prop access, primitive literals, arithmetic (+, -, *), strict equality and inequality, logical conditions and ternaries. Use explicit props and synchronous zero-argument arrow handlers returning a scalar. Handler identifiers may pass through props.

The root must resolve to one supported element. The tag and attribute allowlists live in the compiler. Missing props currently resolve to null. Booleans and null are omitted from visible children. Computed properties, arbitrary calls, imports, loops, mutation, raw HTML, spread, fragments, general arrays, other hooks and event objects remain unsupported here. The narrow M19 effect syntax is described above.

## Limits and recovery

[Resource limits](../src/labs/react/engine/model.ts) cap source at 20,000 UTF-16 code units, components at 32, expression nesting at 48, evaluation depth at 24, operations at 4,000, expanded elements at 256 and cumulative generated text at 32,000 code units. Repeated children count per occurrence. A 3-second worker deadline covers startup, parsing and execution. Parsing runs before syntax-depth checks, so both the input bound and worker deadline matter. Operation counts are internal budget measurements, independent of future playback steps.

## M20 foundation lessons

Run `pnpm dev` and visit `/labs/react/fundamentals/jsx`. Use the learning path or the [review checklist](../HANDOFF.md#where-we-stopped) to follow the four examples. Lessons 1–4 each have Guided, Practice and Mistake variants. Predict hides the trace until a choice. Experiment reruns edited JSX through the restricted worker with the lesson’s fixed interaction sequence (zero, zero, two or one clicks on button index zero). Keep that button in edited counter examples. The diagram summarizes text and scalar inputs, without mounting learner markup.

[Lesson data](../src/labs/react/lesson/foundations.ts) defines the sources, distractors and teaching prompts. [Frame projection](../src/labs/react/lesson/frames.ts) reads only events up to the selected step. Render captures scalar values, queue and apply show pending work, and commit supplies visible text. The model illustrates the approved examples, without arbitrary layout or React scheduling. All ten public lessons share the learning path and browser-local progress. The M19 effects inspector remains separate.

## M21 state and communication

The [review path](../HANDOFF.md#where-we-stopped) links lessons 5–8. Mixed batching replaces the second queued update with a value calculated from the original snapshot. In the default three-call example, pending state goes from zero to one, stays at one and ends at two.

The [cart model](../src/labs/react/engine/cart.ts) accepts exact replacement, append and mutation templates with two integer quantities from 1 through 99 and at most one click. It compares array and item identity inside the worker and reports A for original and B for new references. The mutation intentionally leaves the last committed text stale. No generic mutation, spread or arbitrary array support was added.

The [remaining examples](../src/labs/react/lesson/advancedLessons.ts) use the existing interpreter. The Score counts describe the trace through the selected step. The temperature example passes a callback to Celsius and derives Fahrenheit in App. After playback, the linked number inputs demonstrate the corrected relationship separately. They use one editable reading, round the converted value to three decimal places and never change the trace or learner history.

## M22 effects lessons

The [two lessons](../src/labs/react/lesson/effectLessons.ts) use the M19 controlled worker. Lesson 9 compares a changing dependency, no list and an empty list. Its prediction concerns the virtual title after effects run, which may differ from committed button text. Lesson 10 requests one click and a final unmount. It compares a changing interval delay, a fixed timer and a missing cleanup. Its prediction concerns remaining interval handles. No real browser title, callback scheduling or elapsed time is involved.

The [diagram](../src/labs/react/lesson/EffectDiagram.tsx) shows only the selected trace prefix. Cleanup reports the dependencies captured by the outgoing setup. The next setup supplies the new list. The educational model uses one App effect per authored example. The separate M19 inspector remains available for Strict Mode comparisons. All ten lessons use the same path and topic selector. Prior lessons are suggestions, never locks.

## M23 review and proficiency

In Learn, open Interview for a self-rating and Proficiency for the optional five-question module assessment. Both lessons in a module share the assessment. Results appear after question five. The latest score counts toward the 80% target, with no gate on navigation. The first score stays visible after retries.

Predict keeps a separate attempt history per example. Single and boolean choices submit immediately. Ordering, multiple selection and typed entries use Check answer. Typed answers compare trimmed text, never evaluated code. A multiple selection is normalized to option order before grading. Replay uses the existing trace. Retry hides the diagram, controls, feedback and review panels. [Local checklist](../HANDOFF.md#where-we-stopped).

M26 stores submitted results and ratings in this browser. Unsubmitted answers remain temporary. They do not write to JavaScript learner history or affect guided lesson completion.

## M24 experiment workflow

All ten React lessons share [experiment tools](../src/labs/react/lesson/ExperimentTools.tsx). Manual Run is the default for edits. Auto-run is an opt-in 600 ms debounce for the active example. Edits invalidate playback and abort stale work. Cancelling disables automatic runs. Loading a version or running edited code starts paused. The original and current source use independent worker runs with the same click sequence and unmount settings. The comparison displays final text, virtual resources where applicable and trace length. The active diagram still follows the playback cursor.

Recover working code restores the last successful source and click configuration in the current mounted experiment, falling back to the authored code. Restore code always resets the example. Neither action executes source outside the restricted interpreter.

[Saved versions](../src/labs/react/lesson/experiments.ts) are separate guest records in the same local database. Each explicit save adds a unique ID, schema version, lesson and example scope, source, replay counts, name, note and timestamp. Identical names do not overwrite earlier saves. Search covers names and notes in the selected example. Opened versions are validated and reinterpreted, with no stored executable output. The browser origin determines availability. Notes are local and visible to anyone using the same browser profile. Format 2 backups include both labs, notes and drafts. A format 1 restore leaves React data intact. Shared experiments exclude notes and scores.

## M25 classroom

Select Teacher Mode in a React lesson, or append `?teach=guided`, `?teach=practice` or `?teach=mistake`. Batching uses replacement, functional and mixed. Optional `lang=hi-Latn` selects Hinglish. [Review walkthrough](../HANDOFF.md#where-we-stopped).

The learner stays mounted but hidden and paused. A direct classroom URL starts without a learner workspace. The [teaching surface](../src/labs/react/lesson/ReactClassroom.tsx) uses prepared source, its own playback and a temporary list of up to 30 items. It never records learner attempts, completion or named saves. Editing clears results. Run uses the controlled worker. Checkpoints are lesson-specific phase stops. The independent comparison runs a curated example to its final outcome. Synchronized comparisons and persistent playlists remain follow-ups.

Save teacher file exports the current code in a versioned .guruphoria.json example. Import validates structure, size and lesson/example identity. Edited links carry source in a URL fragment only after opt-in. Anyone with the link can read that source. Shared edits and imported files open paused for inspection before Run. Links above 8,000 characters and QR payloads above 1,800 characters use a file fallback. QR generation stays in the browser. Use a reachable host for another device. No live synchronization or screen recording is started by GuruphoriaLabs.

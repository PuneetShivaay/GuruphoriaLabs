# React Lab · controlled JSX execution

M16 is an internal engine checkpoint. React remains Coming Soon in the catalogue. The first interactive lesson is scheduled for M18. The JavaScript Lab and guest storage formats are unchanged.

## Local review

Use the pinned Node and pnpm versions in the repository root.

1. Run `pnpm exec vitest run src/labs/react --reporter=verbose`. Inspect [interpreter examples](../src/labs/react/engine/interpret.test.ts) and [worker failure tests](../src/labs/react/engine/client.test.ts).
2. Run `pnpm build`, then `pnpm exec playwright test tests/react-worker.spec.ts --workers=2` with Chrome installed and port 4175 free. The [browser harness](../tests/react-worker.spec.ts) builds the worker in memory. It intercepts requests only on its test page. It checks cancellation, rejection of a network call and a successful subsequent interaction.
3. Open the existing catalogue locally and verify that only JavaScript launches. The test harness is excluded from the deployed app.

The main fixture passes the name Asha and nested children into a card. Its action receives a callback that captures six points. The preview contains an enabled button with ID 0. Requesting click 0 yields the diagnostic value 7. This value helps verify expression handling. React ignores handler return values for rendering. No state update, re-render or learner credit follows from the click.

## Execution contract

- Use [runExample](../src/labs/react/engine/client.ts) with source, an optional zero-based click ID and an optional AbortSignal. Preview and click requests each start from the supplied source. Click IDs are valid only for the same source and follow enabled buttons in output order. Each request gets a fresh disposable module worker. Cancellation terminates it even during parsing. The next run starts cleanly.
- [Compile](../src/labs/react/engine/compile.ts) parses with Babel JSX and converts an explicit set of syntax nodes into data operations. It visits unused declarations, both conditional branches and event bodies. Babel's typed JSX syntax tree and source positions fit this requirement. The existing Acorn interpreter describes JavaScript lessons and has no JSX node model. Both Babel dependencies were already transitive and are now explicitly pinned. No Babel transform or generated code is executed.
- [Interpret](../src/labs/react/engine/interpret.ts) uses local maps for bindings, props and captured handler values. Only the worker and trusted tests call this module directly. Return values contain plain preview data or a categorized diagnostic with one-based line and column. The worker sends no functions, parser tree or environment. No DOM mutation, native learner code execution, network access or persistence is provided by the language.
- Future views must treat strings as text, map only explicitly supported attributes and route interactions through the engine. Never insert raw HTML or forward untrusted props wholesale. Display source locations where available and preserve the editor on errors. Diagnostic messages at this internal checkpoint are English. Localization belongs in the learner-facing integration.

## Supported subset

Define a top-level App function or const arrow. A named default function export for App is accepted. Components may render other declared components. Allow one props parameter or simple object destructuring with aliases, local const declarations, one final return, JSX text, children, direct prop access, primitive literals, arithmetic (+, -, *), strict equality and inequality, logical conditions and ternaries. Use explicit props and synchronous zero-argument arrow handlers returning a scalar. Handler identifiers may pass through props.

The root must resolve to one supported element. The tag and attribute allowlists live in the compiler. Missing props currently resolve to null. Booleans and null are omitted from visible children. Computed properties, arbitrary calls, imports, loops, mutation, raw HTML, spread, fragments, arrays, hooks and event objects remain unsupported here. M17 covers state and render semantics. M19 covers effects and cleanup.

## Limits and recovery

[Resource limits](../src/labs/react/engine/model.ts) cap source at 20,000 UTF-16 code units, components at 32, expression nesting at 48, evaluation depth at 24, operations at 4,000, expanded elements at 256 and cumulative generated text at 32,000 code units. Repeated children count per occurrence. A 3-second worker deadline covers startup, parsing and execution. Parsing runs before syntax-depth checks, so both the input bound and worker deadline matter. Operation counts are internal budget measurements, independent of future playback steps.

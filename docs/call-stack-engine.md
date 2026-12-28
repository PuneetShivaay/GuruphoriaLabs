# JavaScript simulator

The [engine](../src/labs/javascript/engine/simulate.ts) is independent of the interface. M4 uses its trace and diagnostics for [lesson playback](../README.md#try-the-call-stack-lesson).

To add optional practice, append an example to the [structured lesson](../src/labs/javascript/lesson/basic.ts) with a unique ID, English and Hinglish names, supported source, expected console rows and required set to false. Run the [content checks](../src/labs/javascript/lesson/basic.test.ts) with pnpm test. The price example adds practice without changing the engine.

## Contract

Call `await simulate(source, signal)` with a JavaScript string and an optional AbortSignal. Success provides `{ ok: true, steps }`. A rejected run provides `{ ok: false, error }` with a kind, message and one-based position. Kinds are syntax, unsupported, runtime, limit and cancelled. Keep the user's draft and discard stale results after edits.

Acorn parses strict ECMAScript 2022 module syntax. A separate allowlist validates even unreachable statements. Module imports and exports are unsupported. The interpreter uses its own environment maps and only interprets allowed nodes. User text never goes to native JavaScript evaluation.

- Use numbers, booleans, strings, undefined, let, const, simple assignment to mutable values, arithmetic, strict equality and relational comparisons.
- Use named function declarations or arrows assigned at declaration, simple parameters, nested calls, return and console.log. Arguments are evaluated left to right. Functions may be supplied as callbacks to the operations below. Variable declarations using var, loops, branching and arbitrary object access remain outside this subset.
- Each step records a source range (one-based start, exclusive end), a structured event, a stack from script to active frame and console rows of raw values. The event key selects a future explanation. Evaluate marks an expression statement before evaluation. A call includes the new frame. Return removes the frame and reports its name and result. A log includes its newly appended row. Finish has an empty stack. Treat snapshots as read-only and preserve undefined values.
- For the trusted Chrome fixture the script calls trustedExample, then outer(3), then addOne(3). The inner call logs 3 and returns 4. The outer function returns 8, which is logged next. The final implicit return is undefined.

## Event loop and Promises

The [scheduler](../src/labs/javascript/engine/eventLoop.ts) belongs to one simulation. Playback reads snapshots and never schedules learner callbacks on the browser’s real event loop. Timers accept a named function, an inline arrow or an anonymous function, and an optional integer delay from 0 through 2147483647 ms. Zero is the default. Registration, eligibility, queueing, selection and execution are separate steps.

Time starts at zero. The model assigns no elapsed time to synchronous work and jumps to the next deadline only when no tasks or microtasks are ready. Equal deadlines follow registration order. The model omits browser throttling, timer clamping, rendering, cancellation of individual timers and other task sources. It demonstrates scheduling order without predicting real elapsed time.

Promise.resolve accepts a plain value or an existing simulated Promise. Each .then takes one callback and returns a pending Promise. Handlers join the microtask queue in registration order when their input fulfills. A plain return fulfills the next Promise. Microtasks drain after the script and after each timer task, including newly added reactions. Rejection, explicit constructors and returning another Promise from a handler are unsupported. Invalid edits stop simulation and preserve the editor text.

The [browser comparison](../tests/event-loop.spec.ts) runs only fixed trusted examples natively. [Unit tests](../src/labs/javascript/engine/eventLoop.test.ts) cover nested scheduling, equal deadlines, callback scope, cancellation, unsupported inputs and independent snapshots.

## Async functions

Each async invocation allocates a pending result Promise and starts synchronously. Awaiting a primitive or a fulfilled Promise still suspends the frame. A pending Promise holds the continuation until fulfillment. The shared FIFO microtask queue resumes the saved interpreter cursor with the original locals, even across nested calls or multiple waits. A plain return fulfills the result Promise and releases its handlers.

The simulator supports fulfillment only. Use `return await p` to return a fulfilled value. Returning a Promise directly would require adoption, which is unsupported. Top-level await, generators, rejection handling and network access are outside this lesson. [Unit tests](../src/labs/javascript/engine/async.test.ts) exercise the boundaries. [Browser tests](../tests/async.spec.ts) compare a fixed trusted example with Chrome and check rewinding.

## Bounds and verification

The [limits](../src/labs/javascript/engine/model.ts) are 12,000 source code units, syntax depth 48, 24 simultaneous function calls, 1,000 steps, 2,048 code units per string and a cumulative 1,000,000 serialized code-unit trace budget. This is a size estimate, not a heap quota. The estimate counts undefined locals. The engine checks cancellation before parsing and yields to the event loop every 16 steps. Parsing and individual batches run synchronously.

Run `pnpm test` for [trace and failure cases](../src/labs/javascript/engine/simulate.test.ts). Run `pnpm check` and then `pnpm test:browser` for [the native comparison](../tests/engine.spec.ts). Playwright runs one fixed instructor-authored function in Chrome and compares its logged values with the interpreter in the test process. Never replace the native fixture with editor or shared input.

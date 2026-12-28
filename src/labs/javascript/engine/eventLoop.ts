import type { Node } from "acorn";
import {
  fail,
  range,
  type Event,
  type LoopState,
  type Primitive,
  type PromiseRef,
  type Step,
  type Value,
} from "./model";

type Timer<C> = {
  id: number;
  due: number;
  eligible: boolean;
  node: Node;
  callback: C;
};
type Reaction<C> = { from: number; to: number; node: Node } & (
  | { callback: C }
  | { continuation: string; resume: () => Generator<Step, void> }
);
type PromiseRecord<C> = {
  state: "pending" | "fulfilled";
  value: Primitive;
  handlers: Reaction<C>[];
};
type Snapshot = (node: Node, event: Event) => Step;

// A run owns its queues. Snapshots expose only scalar values and IDs, never
// interpreter environments or references to live queues.
export class EventLoop<C> {
  private now = 0;
  private nextTimer = 1;
  private timers: Timer<C>[] = [];
  private tasks: Timer<C>[] = [];
  private microtasks: Reaction<C>[] = [];
  private promises: PromiseRecord<C>[] = [];
  constructor(private snapshot: Snapshot) {}

  get used() {
    return this.nextTimer > 1 || this.promises.length > 0;
  }
  state(): LoopState {
    return {
      now: this.now,
      timers: this.timers.map(({ id, due, eligible }) => ({
        id,
        due,
        eligible,
      })),
      tasks: this.tasks.map((t) => t.id),
      microtasks: this.microtasks.map((r) => ({
        from: r.from,
        to: r.to,
        ...("continuation" in r ? { continuation: r.continuation } : {}),
      })),
      promises: this.promises.map(({ state, value }, i) => ({
        id: i + 1,
        state,
        value,
      })),
    };
  }

  *schedule(node: Node, callback: C, delay: Value) {
    if (
      typeof delay !== "number" ||
      !Number.isInteger(delay) ||
      delay < 0 ||
      delay > 2147483647
    )
      fail(
        "unsupported",
        "Use a non-negative whole number of milliseconds up to 2147483647.",
        range(node).start,
      );
    const id = this.nextTimer++;
    this.timers.push({
      id,
      node,
      callback,
      due: this.now + delay,
      eligible: false,
    });
    this.timers.sort((a, b) => a.due - b.due || a.id - b.id);
    yield this.snapshot(node, { key: "timer", id });
    yield* this.enqueueDue();
    return id;
  }
  private *enqueueDue() {
    while (this.timers.length && this.timers[0]!.due <= this.now) {
      const timer = this.timers[0]!;
      timer.eligible = true;
      yield this.snapshot(timer.node, { key: "eligible", id: timer.id });
      this.tasks.push(this.timers.shift()!);
      yield this.snapshot(timer.node, { key: "queued", id: timer.id });
    }
  }
  *resolve(node: Node, value: Value) {
    if (typeof value === "object") return value;
    const id = this.promises.push({ state: "fulfilled", value, handlers: [] });
    yield this.snapshot(node, { key: "resolved", id });
    return Object.freeze({ promiseId: id });
  }
  pending() {
    const promiseId = this.promises.push({
      state: "pending",
      value: undefined,
      handlers: [],
    });
    return Object.freeze({ promiseId });
  }
  value(ref: PromiseRef) {
    return this.promises[ref.promiseId - 1]!.value;
  }
  enqueue(reaction: Reaction<C>) {
    const record = this.promises[reaction.from - 1]!;
    if (record.state === "fulfilled") this.microtasks.push(reaction);
    else record.handlers.push(reaction);
  }
  *fulfill(node: Node, to: number, result: Value) {
    if (typeof result === "object")
      fail(
        "unsupported",
        "Return a plain value. Promise adoption is outside this lesson.",
        range(node).start,
      );
    const child = this.promises[to - 1]!;
    child.state = "fulfilled";
    child.value = result;
    this.microtasks.push(...child.handlers);
    child.handlers = [];
    yield this.snapshot(node, { key: "resolved", id: to });
  }
  *then(node: Node, parent: PromiseRef, callback: C) {
    const to = this.pending().promiseId;
    this.enqueue({ node, from: parent.promiseId, to, callback });
    yield this.snapshot(node, { key: "pending", id: to });
    return Object.freeze({ promiseId: to });
  }

  *drain(
    invoke: (node: Node, callback: C, args: Value[]) => Generator<Step, Value>,
  ) {
    // Finish every microtask checkpoint, including reactions added by reactions,
    // before starting a timer task. Time advances only when no work is ready.
    while (this.microtasks.length || this.tasks.length || this.timers.length) {
      const reaction = this.microtasks.shift();
      if (reaction) {
        if ("resume" in reaction) {
          yield* reaction.resume();
          continue;
        }
        const { from, to, node, callback } = reaction;
        yield this.snapshot(node, { key: "microtask", id: to });
        const result = yield* invoke(node, callback, [
          this.promises[from - 1]!.value,
        ]);
        yield* this.fulfill(node, to, result);
        continue;
      }
      if (!this.tasks.length) {
        const next = this.timers[0]!;
        this.now = next.due;
        yield this.snapshot(next.node, { key: "advance" });
        yield* this.enqueueDue();
      }
      const task = this.tasks.shift()!;
      yield this.snapshot(task.node, { key: "task", id: task.id });
      yield* invoke(task.node, task.callback, []);
    }
  }
}

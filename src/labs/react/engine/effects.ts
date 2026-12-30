import { LessonError, type Expression } from "./compile";
import type { EffectPlan } from "./effectSyntax";
import type { EffectEvent, Scalar, TraceEvent } from "./model";

type Instance = {
  component: string;
  slot: number;
  plan: EffectPlan;
  dependencies: Scalar[] | null;
  read: (expression: Expression) => Scalar;
  interval?: number;
};

function sameInputs(previous: Instance, current: Instance) {
  const a = previous.dependencies,
    b = current.dependencies;
  return (
    a !== null &&
    b !== null &&
    a.length === b.length &&
    a.every((item, i) => Object.is(item, b[i]))
  );
}

// Each run owns its own virtual resources. A leaked interval deliberately remains
// visible in the trace, but cannot schedule work in the host.
export function effectRuntime(
  record: (event: TraceEvent) => void,
  strict: boolean,
) {
  const mounted = new Map<string, Instance[]>();
  const pending = new Map<string, Instance[]>();
  const intervals = new Map<number, number>();
  let title = "",
    nextId = 1;
  function emit(
    instance: Instance,
    phase: EffectEvent["phase"],
    reason: EffectEvent["reason"],
  ) {
    const { component, slot, plan, dependencies } = instance;
    record({
      component,
      slot,
      phase,
      reason,
      dependencies,
      title,
      intervals: Array.from(intervals, ([id, delay]) => ({ id, delay })),
      at: phase === "cleanup" ? plan.cleanup!.at : plan.at,
    });
  }
  function setup(instance: Instance, reason: EffectEvent["reason"]) {
    const { plan, read } = instance;
    if (plan.title) title = String(read(plan.title));
    if (plan.delay) {
      instance.interval = nextId++;
      const delay = read(plan.delay);
      if (
        typeof delay !== "number" ||
        !Number.isSafeInteger(delay) ||
        delay < 0 ||
        delay > 2147483647
      )
        throw new LessonError(
          "unsupported",
          "Use an integer interval between 0 and 2147483647 ms.",
          plan.delay.at,
        );
      intervals.set(instance.interval, delay);
    }
    emit(instance, "setup", reason);
  }
  function cleanup(instance: Instance, reason: EffectEvent["reason"]) {
    const action = instance.plan.cleanup;
    if (!action) return;
    if (action.clear && instance.interval !== undefined)
      intervals.delete(instance.interval);
    if (action.title) title = String(instance.read(action.title));
    emit(instance, "cleanup", reason);
  }
  function prepare(
    component: string,
    plans: EffectPlan[],
    read: Instance["read"],
  ) {
    if (!plans.length) return;
    pending.set(
      component,
      plans.map((plan, slot) => ({
        component,
        slot,
        plan,
        read,
        dependencies: plan.dependencies?.map(read) ?? null,
      })),
    );
  }
  function remove(component: string) {
    for (const effect of mounted.get(component) ?? [])
      cleanup(effect, "unmount");
    mounted.delete(component);
  }
  function flush(order: string[]) {
    const scheduled: { instance: Instance; reason: EffectEvent["reason"] }[] =
      [];
    for (const component of order) {
      const next = pending.get(component);
      if (!next) continue;
      const previous = mounted.get(component);
      mounted.set(
        component,
        next.map((instance) => {
          const old = previous?.[instance.slot];
          if (old && sameInputs(old, instance)) {
            emit(instance, "skip", "stable");
            return old;
          }
          const reason = !old
            ? "mount"
            : instance.dependencies === null
              ? "always"
              : "changed";
          if (old) cleanup(old, reason);
          scheduled.push({ instance, reason });
          return instance;
        }),
      );
    }
    pending.clear();
    // All old cleanups finish before any new setup, in hook declaration order.
    for (const { instance, reason } of scheduled) setup(instance, reason);
    if (strict) {
      const fresh = scheduled.filter((item) => item.reason === "mount");
      for (const item of fresh) cleanup(item.instance, "strict");
      for (const item of fresh) setup(item.instance, "strict");
    }
  }
  return { prepare, remove, flush };
}

import { expect, test } from "vitest";
import { simulate } from "./simulate";
import { timerSource, promiseSource, lessons } from "../lesson/lessons";
import { explain } from "../lesson/guide";

async function trace(source: string) {
  const result = await simulate(source);
  if (!result.ok) throw new Error(result.error.message);
  return result.steps;
}
test("zero delay becomes eligible before the callback runs", async () => {
  const steps = await trace(timerSource);
  const phase = (key: string) => steps.find((s) => s.event.key === key);
  expect(phase("timer")?.loop?.timers).toEqual([
    { id: 1, due: 0, eligible: false },
  ]);
  expect(phase("eligible")?.loop?.timers[0]?.eligible).toBe(true);
  expect(phase("queued")?.loop).toMatchObject({ tasks: [1], timers: [] });
  expect(phase("queued")?.output).toEqual([["Start"]]);
  expect(phase("queued")?.stack[0]?.name).toBe("script");
  expect(phase("task")?.stack).toEqual([]);
  expect(phase("task")?.output).toEqual([["Start"], ["End"]]);
  expect(steps.at(-1)?.output).toEqual([["Start"], ["End"], ["Timer"]]);
});
test("replay restores pending promises, task queue and console", async () => {
  const steps = await trace(promiseSource);
  expect(steps).toEqual(await trace(promiseSource));
  const checkpoint = steps.find((s) => s.event.key === "scriptEnd");
  expect(checkpoint?.loop).toMatchObject({
    tasks: [1],
    microtasks: [{ from: 1, to: 2 }],
    promises: [{ state: "fulfilled" }, { state: "pending" }],
  });
  expect(checkpoint?.output).toEqual([["Start"], ["End"]]);
  expect(steps.at(-1)?.output).toEqual([
    ["Start"],
    ["End"],
    ["Promise"],
    ["Timer"],
  ]);
  expect(steps.at(-1)?.loop).toMatchObject({
    tasks: [],
    microtasks: [],
    timers: [],
    promises: [{ state: "fulfilled" }, { state: "fulfilled" }],
  });
});
test("FIFO microtasks drain between timer tasks and preserve lexical environments", async () => {
  const steps = await trace(`
function schedule(n) {
 setTimeout(function(){console.log(n);Promise.resolve(n).then(x=>console.log(x+1));},5);
}
schedule(3);
setTimeout(()=>console.log(8),5);
const p=Promise.resolve(1);
const q=p.then(x=>x+1);
q.then(x=>console.log(x));
p.then(x=>console.log(x));`);
  expect(steps.at(-1)?.output).toEqual([[1], [2], [3], [4], [8]]);
  expect(
    steps.filter((s) => s.event.key === "advance").map((s) => s.loop?.now),
  ).toEqual([5]);
});
test("new timers start from the current virtual time", async () => {
  const steps = await trace(
    'setTimeout(()=>setTimeout(()=>console.log("nested"),5),20);setTimeout(()=>console.log("first"),24);',
  );
  expect(
    steps.filter((s) => s.event.key === "log").map((s) => s.loop?.now),
  ).toEqual([24, 25]);
});
test("scheduled callbacks use live bindings, never native code", async () => {
  const steps = await trace(
    'let message="first"; function report(){console.log(message)} setTimeout(report);message="last";',
  );
  expect(steps.at(-1)?.output).toEqual([["last"]]);
});
test.each([
  'setTimeout("bad",0)',
  'Promise.resolve(1).then("bad")',
  'setTimeout(()=>fetch("bad"),0)',
  "setTimeout(()=>{},-1)",
  "(1).then(x=>x)",
  "const Promise=1;",
  "Promise.reject(0)",
  "Promise.resolve().then(()=>Promise.resolve(2))",
])("rejects unsupported %s", async (source) => {
  expect(await simulate(source)).toMatchObject({ ok: false });
});
test("self-scheduling work hits the trace limits", async () => {
  expect(
    await simulate("function again(){setTimeout(again)} again()"),
  ).toMatchObject({ ok: false, error: { kind: "limit" } });
});
test("long asynchronous traces can be cancelled", async () => {
  const control = new AbortController();
  const result = simulate(promiseSource, control.signal);
  control.abort();
  expect(await result).toMatchObject({
    ok: false,
    error: { kind: "cancelled" },
  });
});
for (const lesson of Object.values(lessons)) {
  if (!lesson) continue;
  test.each(lesson.examples)(
    "content matches trace and both languages for $id",
    async (example) => {
      const steps = await trace(example.source);
      expect(steps.at(-1)?.output).toEqual(example.expected);
      for (const step of steps)
        for (const language of ["en", "hi-Latn"] as const) {
          expect(explain(step, language)).toHaveLength(2);
        }
    },
  );
}

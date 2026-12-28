import { expect, test } from "vitest";
import { simulate } from "./simulate";
async function trace(source: string) {
  const result = await simulate(source);
  if (!result.ok) throw new Error(result.error.message);
  return result.steps;
}
test("await restores the same locals and frame across two suspensions", async () => {
  const steps =
    await trace(`async function plus(n){const a=await n;return a+await 2}
plus(5).then(x=>console.log(x));console.log("caller")`);
  const resumes = steps.filter((s) => s.event.key === "resume");
  expect(resumes).toHaveLength(2);
  expect(resumes[0]?.stack[0]).toMatchObject({ id: 1, locals: { n: 5 } });
  expect(resumes[1]?.stack[0]).toMatchObject({ id: 1, locals: { n: 5, a: 5 } });
  expect(steps.at(-1)?.output).toEqual([["caller"], [7]]);
});
test("a nested suspension returns to its own caller and waits for pending work", async () => {
  const steps = await trace(`const inner=async x=>await x;
async function outer(){const p=inner(3);console.log("outer");return await p}
outer().then(n=>console.log(n));console.log("script")`);
  expect(
    steps
      .filter((s) => s.event.key === "suspend")
      .map((s) => s.stack.at(-1)?.name),
  ).toEqual(["outer", "script"]);
  expect(steps.at(-1)?.output).toEqual([["outer"], ["script"], [3]]);
});
test("independent calls share FIFO order with then handlers", async () => {
  const steps = await trace(`async function work(x){await 0;console.log(x)}
work(1);Promise.resolve().then(()=>console.log(2));work(3);`);
  expect(steps.at(-1)?.output).toEqual([[1], [2], [3]]);
});
test.each([
  "async function f(){return Promise.resolve(1)} f()",
  "async function f(){await fetch('x')}",
  "function* f(){yield 2}",
])("rejects unsupported source %s", async (code) => {
  expect(await simulate(code)).toMatchObject({
    ok: false,
    error: { kind: "unsupported" },
  });
});

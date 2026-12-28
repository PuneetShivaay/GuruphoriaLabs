import { expect, test } from "vitest";
import { simulate } from "./simulate";
import { limits } from "./model";

async function trace(source: string) {
  const result = await simulate(source);
  if (!result.ok) throw new Error(result.error.message);
  return result.steps;
}
const nested = `function inner(n) {
  console.log(n);
  return n + 1;
}
function outer(n) {
  const answer = inner(n);
  return answer * 2;
}
console.log(outer(3));`;

test("nested calls produce independent, replayable states and one-based positions", async () => {
  const steps = await trace(nested);
  expect(steps).toEqual(await trace(nested));
  expect(steps.map((step) => step.event.key)).toEqual([
    "start",
    "evaluate",
    "call",
    "call",
    "evaluate",
    "log",
    "return",
    "bind",
    "return",
    "log",
    "finish",
  ]);
  expect(steps[3]?.stack.map((f) => f.name)).toEqual([
    "script",
    "outer",
    "inner",
  ]);
  expect(steps[3]?.source.start).toEqual({ line: 6, column: 18 });
  expect(steps[5]?.stack.at(-1)?.locals).toEqual({ n: 3 });
  expect(steps[5]?.output).toEqual([[3]]);
  expect(steps[6]?.event).toEqual({ key: "return", name: "inner", value: 4 });
  expect(steps[6]?.source.start).toEqual({ line: 3, column: 3 });
  expect(steps[6]?.stack.at(-1)?.locals).toEqual({ n: 3 });
  expect(steps[7]?.stack.at(-1)?.locals).toEqual({ n: 3, answer: 4 });
  expect(steps[8]?.event).toEqual({ key: "return", name: "outer", value: 8 });
  expect(steps.at(-1)?.stack).toEqual([]);
  expect(steps.at(-1)?.output).toEqual([[3], [8]]);
});

test("counts uninitialized locals against the trace budget", async () => {
  const declarations = Array.from(
    { length: 400 },
    (_, i) => "let variable" + i + ";",
  ).join("");
  expect(await simulate(declarations)).toMatchObject({
    ok: false,
    error: {
      kind: "limit",
      message: "Reduce logged output or simplify the example.",
    },
  });
});

test("uses lexical bindings and distinct frames for repeated calls", async () => {
  const steps = await trace(`
let x = 2;
function read(){return x;}
function run(x){return read()+x;}
console.log(run(3),run(5));
x=8;
console.log(read());`);
  expect(steps.at(-1)?.output).toEqual([[5, 7], [8]]);
  const ids = steps
    .filter((s) => s.event.key === "call")
    .map((s) => s.stack.at(-1)?.id);
  expect(ids).toEqual([1, 2, 3, 4, 5]);
});

test("evaluates arguments left to right, honors early return and implicit undefined", async () => {
  const steps = await trace(`
const double = x => x * 2;
function report(x){console.log(x); return double(x); console.log(0);}
function empty(){}
console.log(report(1), report(2), empty(), !false, -1<0, 'x'+3, 2==='2');`);
  expect(steps.at(-1)?.output).toEqual([
    [1],
    [2],
    [2, 4, undefined, true, true, "x3", false],
  ]);
});
test("ordinary identifiers never read inherited properties", async () => {
  const steps = await trace(
    "const __proto__=1; const constructor=2; console.log(__proto__,constructor);",
  );
  expect(steps.at(-1)?.output).toEqual([[1, 2]]);
});
test.each([
  ["const x = ;", "syntax"],
  ["let a = a;", "runtime"],
  ["console.log(missing);", "runtime"],
  ["const x=1; x=2;", "runtime"],
  ["let x=1; x();", "runtime"],
  ["while(true){}", "unsupported"],
  ['function unused(){fetch("x")}', "unsupported"],
  ['console["log"](1);', "unsupported"],
  ['console.log.constructor("return 42")();', "unsupported"],
  ["globalThis.document", "unsupported"],
  ["console.log(...x)", "unsupported"],
  ['import "foo"', "unsupported"],
  ["function unused(){ {let x=3;} }", "unsupported"],
  ["function f(){return ()=>42;}", "unsupported"],
  ["async function f(){}", "unsupported"],
  ["setTimeout(f,0)", "runtime"],
  ["setTimeout('bad',0)", "unsupported"],
  ['eval("bad")', "unsupported"],
  ["console.log(/ab/)", "unsupported"],
])("rejects %s without returning a partial trace", async (source, kind) => {
  const result = await simulate(source);
  expect(result).toMatchObject({ ok: false, error: { kind } });
  expect(result).not.toHaveProperty("steps");
});
test("locates unsupported source even after valid statements", async () => {
  expect(await simulate("console.log(1);\n  window.alert(1)")).toMatchObject({
    ok: false,
    error: { at: { line: 2, column: 3 }, kind: "unsupported" },
  });
});
test.each([
  " ".repeat(limits.source + 1),
  "function recurse(){recurse()} recurse();",
  "1;".repeat(limits.steps + 1),
  "!".repeat(limits.nesting + 1) + "true",
  'let a="abcdefgh";' + "a=a+a;".repeat(10),
  'const text="' + "x".repeat(1000) + '";' + "console.log(text);".repeat(70),
])(
  "bounds source, calls, steps, syntax depth, strings and trace size (%#)",
  async (source) => {
    expect(await simulate(source)).toMatchObject({
      ok: false,
      error: { kind: "limit" },
    });
  },
);
test("supports pre-cancellation and cancellation after execution starts", async () => {
  const abort = new AbortController();
  const running = simulate("1;".repeat(100), abort.signal);
  abort.abort();
  expect(await running).toMatchObject({
    ok: false,
    error: { kind: "cancelled" },
  });
  expect(await simulate("bad syntax", abort.signal)).toMatchObject({
    ok: false,
    error: { kind: "cancelled" },
  });
  expect((await trace("console.log(4)")).at(-1)?.output).toEqual([[4]]);
});

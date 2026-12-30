import { expect, test } from "vitest";
import { interpret } from "./interpret";
import { limits } from "./model";

function counter(actions: string) {
  return `function App(){
 const [count,setCount]=useState(0);
 return <button onClick={()=>{${actions}}}>{count}</button>
 }`;
}
function replay(source: string, clicks: number[]) {
  const result = interpret({ source, clicks });
  if (!result.ok) throw Error(JSON.stringify(result.error));
  return result;
}
const replacement = "setCount(count+1);";
const functional = "setCount(previous=>previous+1);";
test.each([
  [replacement.repeat(3), [1, 1, 1]],
  [functional.repeat(3), [1, 2, 3]],
  ["setCount(5);" + functional + "setCount(42);", [5, 6, 42]],
  [functional + replacement + functional, [1, 1, 2]],
] as const)("snapshot and ordered queue for %s", (actions, expected) => {
  const { root, trace } = replay(counter(actions), [0]);
  expect(trace.map((event) => event.phase)).toEqual([
    "render",
    "commit",
    "event",
    "queue",
    "queue",
    "queue",
    "apply",
    "apply",
    "apply",
    "render",
    "commit",
  ]);
  expect(
    trace
      .filter((event) => event.phase === "apply")
      .map((event) => event.after),
  ).toEqual(expected);
  expect(trace[2]).toMatchObject({ snapshot: { state: { count: 0 } } });
  expect(trace[1]).toMatchObject({ root: { children: ["0"] } });
  expect(root.children).toEqual([String(expected.at(-1))]);
});
test("replay uses fresh snapshots and can resume from an earlier event prefix", () => {
  const source = counter(replacement.repeat(3));
  const first = replay(source, [0]);
  const next = replay(source, [0, 0]);
  expect(next.trace.slice(0, first.trace.length)).toEqual(first.trace);
  expect(next.root.children).toEqual(["2"]);
  expect(next).toEqual(replay(source, [0, 0]));
});
test("a no-op batch leaves the previous commit intact", () => {
  const result = replay(counter("setCount(5);setCount(0);"), [0]);
  expect(result.trace.at(-1)?.phase).toBe("unchanged");
  expect(result.trace.filter((event) => event.phase === "commit")).toHaveLength(
    1,
  );
});
test("siblings have independent identities and only the updated child renders", () => {
  const source = `function Counter(){const [n,setN]=useState(0);return <button onClick={()=>setN(x=>x+1)}>{n}</button>}
 const App=()=> <section><Counter/><Counter/></section>`;
  const { trace, root } = replay(source, [1, 0, 1]);
  expect(root.children).toMatchObject([
    { children: ["1"] },
    { children: ["2"] },
  ]);
  const renders = trace
    .filter((event) => event.phase === "render")
    .map((event) => event.snapshot.component);
  expect(renders).toHaveLength(6);
  expect(renders[1]).not.toBe(renders[2]);
  expect(renders.slice(3)).toEqual([renders[2], renders[1], renders[2]]);
});
test("state survives parent changes and resets after unmount", () => {
  const source = `function Child(){const [n,setN]=useState(0);return <button onClick={()=>setN(n+1)}>{n}</button>}
 function App(){const [show,setShow]=useState(true);const [tick,setTick]=useState(0);
 return <div><button onClick={()=>setShow(show===false)}>Toggle</button><button onClick={()=>setTick(t=>t+1)}>{tick}</button>{show&&<Child/>}</div>}`;
  expect(replay(source, [2, 1]).root.children[2]).toMatchObject({
    children: ["1"],
  });
  expect(replay(source, [2, 0, 0]).root.children[2]).toMatchObject({
    children: ["0"],
  });
});
test("a handler passed to a child batches two state slots in its owner", () => {
  const source = `const Action=({tap})=><button onClick={tap}>Go</button>;
 function App(){const [a,setA]=useState(2);const [b,setB]=useState(3);
 const swap=()=>{setA(b);setB(a);}; return <div>{a}{b}<Action tap={swap}/></div>}`;
  expect(replay(source, [0]).root.children.slice(0, 2)).toEqual(["3", "2"]);
});
test.each([
  "setCount(()=>2)",
  "setCount(n=>fetch(n))",
  "setCount(window.value)",
  "setCount(1);alert(1)",
  "setCount(n=>setCount(n))",
])("rejects disallowed update before clicking: %s", (action) => {
  expect(interpret({ source: counter(action) }).ok).toBe(false);
});
test("invalid or excessive histories fail before replay", () => {
  const source = counter(functional);
  expect(
    interpret({ source, clicks: Array(limits.clicks + 1).fill(0) }),
  ).toMatchObject({ error: { kind: "limit" } });
  expect(interpret({ source, clicks: [-1] })).toMatchObject({
    error: { kind: "interaction" },
  });
  expect(interpret({ source, clicks: [0], click: 0 })).toMatchObject({
    error: { kind: "interaction" },
  });
});

test("branching from the same prefix preserves the old trace and uses the selected handler", () => {
  const source = `function App(){const [n,setN]=useState(0);
 return <section><button onClick={()=>setN(n+1)}>{n}</button><button onClick={()=>setN(x=>x*2)}>Double</button></section>}`;
  const prefix = replay(source, [0, 0]);
  const left = replay(source, [0, 0, 0]);
  const right = replay(source, [0, 0, 1]);
  for (const branch of [left, right])
    expect(branch.trace.slice(0, prefix.trace.length)).toEqual(prefix.trace);
  expect(left.root.children[0]).toMatchObject({ children: ["3"] });
  expect(right.root.children[0]).toMatchObject({ children: ["4"] });
});

test("clicks on controls that disappear are rejected against the latest commit", () => {
  const source = `function App(){const [visible,setVisible]=useState(true);
 return <section>{visible&&<button onClick={()=>setVisible(false)}>Hide</button>}</section>}`;
  expect(interpret({ source, clicks: [0, 0] })).toMatchObject({
    error: { kind: "interaction" },
  });
});

test("a repeated large snapshot cannot exceed the trace budget", () => {
  const source = `function App(){const [label,setLabel]=useState("${"a".repeat(8000)}");return <button onClick={()=>setLabel(label)}>Keep</button>}`;
  expect(interpret({ source, clicks: Array(30).fill(0) })).toMatchObject({
    error: {
      kind: "limit",
      message: "Shorten the replay or reduce preview size.",
    },
  });
});

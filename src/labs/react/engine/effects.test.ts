import { test, expect } from "vitest";
import { interpret } from "./interpret";
import type { EffectEvent, Request } from "./model";

const body = `const id=setInterval(()=>{},1000);
 document.title="Active "+count;
 return ()=>{clearInterval(id);document.title="Closed "+count;};`;
function counter(deps: string, action = body) {
  return `function App(){
 const [count,setCount]=useState(0);
 useEffect(()=>{${action}}${deps});
 return <button onClick={()=>setCount(count+1)}>{count}</button>
}`;
}
function simulate(source: string, options: Omit<Request, "source"> = {}) {
  const result = interpret({ source, ...options });
  if (!result.ok) throw Error(JSON.stringify(result.error));
  const events = result.trace.filter(
    (event): event is EffectEvent => "reason" in event,
  );
  return { events, trace: result.trace };
}
test("commit precedes setup, old cleanup precedes replacement, final unmount releases resources", () => {
  const request = { clicks: [0], unmount: true };
  const { events, trace } = simulate(counter(",[count]"), request);
  expect(trace.map((e) => e.phase)).toEqual([
    "render",
    "commit",
    "setup",
    "event",
    "queue",
    "apply",
    "render",
    "commit",
    "cleanup",
    "setup",
    "unmount",
    "cleanup",
  ]);
  expect(events.map((e) => [e.title, e.intervals.map((i) => i.id)])).toEqual([
    ["Active 0", [1]],
    ["Closed 0", []],
    ["Active 1", [2]],
    ["Closed 1", []],
  ]);
  expect(events.map((e) => e.dependencies)).toEqual([[0], [0], [1], [1]]);
  expect(simulate(counter(",[count]"), request).trace).toEqual(trace);
});
test("empty dependencies keep the first cleanup closure", () => {
  const { events } = simulate(counter(",[]"), {
    clicks: [0, 0],
    unmount: true,
  });
  expect(events.map((e) => e.phase)).toEqual([
    "setup",
    "skip",
    "skip",
    "cleanup",
  ]);
  expect(events.at(-1)?.title).toBe("Closed 0");
});
test("omitted dependencies run after each render", () => {
  const { events } = simulate(counter(""), { click: 0 });
  expect(events.map((e) => e.reason)).toEqual(["mount", "always", "always"]);
});
test("compare dependency slots independently and flush all cleanups before setups", () => {
  const source = counter(",[count]").replace(
    "return <button",
    `useEffect(()=>{${body}},[0,count]);return <button`,
  );
  const { events } = simulate(source, { click: 0 });
  expect(events.map((e) => e.phase + e.slot)).toEqual([
    "setup0",
    "setup1",
    "cleanup0",
    "cleanup1",
    "setup0",
    "setup1",
  ]);
});
test("strict effect replay stresses only fresh mounts", () => {
  const { events } = simulate(counter(",[count]"), {
    strictEffects: true,
    click: 0,
    unmount: true,
  });
  expect(events.map((e) => e.reason)).toEqual([
    "mount",
    "strict",
    "strict",
    "changed",
    "changed",
    "unmount",
  ]);
  expect(events.at(-1)?.intervals).toEqual([]);
});
test("missing cleanup leaks virtual handles only within one run", () => {
  const source = counter(",[count]", "const id=setInterval(()=>{},100);");
  const { events } = simulate(source, {
    strictEffects: true,
    click: 0,
    unmount: true,
  });
  expect(events.at(-1)?.intervals).toHaveLength(3);
  expect(simulate(source).events[0]?.intervals).toEqual([
    { id: 1, delay: 100 },
  ]);
});
test("memo reuses stable children, own state updates still render and remount resets state", () => {
  const source = `const Child=React.memo(({value})=>{
 const [count,set]=useState(0);
 useEffect(()=>{${body}},[count,value]);
 return <button onClick={()=>set(count+1)}>{count}</button>
 });
 function App(){
 const [n,change]=useState(0);
 return <div><button onClick={()=>change(n+1)}>Next</button>
 {n===3?null:<Child value={n===2?1:0}/>}</div>
 }`;
  const { events, trace } = simulate(source, { clicks: [0, 1, 0, 0, 0] });
  expect(trace.filter((e) => e.phase === "memo")).toHaveLength(1);
  expect(
    events.filter((e) => e.phase === "setup").map((e) => e.dependencies),
  ).toEqual([
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 0],
  ]);
  expect(events.filter((e) => e.reason === "unmount")).toHaveLength(1);
});
test("siblings receive separate effect slots and child setup runs before parent", () => {
  const source = `function Part({count}){useEffect(()=>{${body}},[]);return <p>{count}</p>}
 function App(){useEffect(()=>{document.title="Parent"},[]);return <div><Part count={1}/><Part count={2}/></div>}`;
  const { events } = simulate(source, { unmount: true });
  expect(events.map((e) => e.title)).toEqual([
    "Active 1",
    "Active 2",
    "Parent",
    "Closed 1",
    "Closed 2",
  ]);
  expect(events[0]?.component).not.toBe(events[1]?.component);
});
test.each([
  "fetch('x');",
  "document.body='x';",
  "const id=setInterval(()=>fetch('x'),10);",
  "return ()=>{localStorage.clear()};",
  "return ()=>clearInterval(1);",
  "const id=setInterval(()=>{},-1);",
  "const count=setInterval(()=>{},2);",
  "setCount(3);",
  "return async()=>{};",
])("reject invalid operations in effect: %s", (statement) => {
  expect(interpret({ source: counter(",[]", statement) }).ok).toBe(false);
});
test("validate options and reject dynamic dependency lists and shadowed effect APIs", () => {
  expect(interpret({ source: counter(",count") }).ok).toBe(false);
  expect(
    interpret({ source: counter(",[]").replace("App()", "App(document)") }).ok,
  ).toBe(false);
  expect(
    interpret({ source: counter(",[]"), unmount: 1 as unknown as boolean }).ok,
  ).toBe(false);
});

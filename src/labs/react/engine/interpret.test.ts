import { expect, test } from "vitest";
import { interpret } from "./interpret";
import { limits } from "./model";

const sample = `function Card({ name: label, children }) {
 return <section title={label}><h2>{label}</h2>{children}</section>;
}
const Action = props => <button onClick={props.action}>{props.children}</button>;
export default function App() {
 const points = 2 * 3;
 const reward = () => { return points + 1; };
 return <Card name="Asha"><Action action={reward}>Try {points}</Action></Card>;
}`;
test("components, aliases and children keep event closures private and reproducible", () => {
  const result = interpret({ source: sample });
  expect(result).toMatchObject({
    ok: true,
    root: {
      tag: "section",
      attributes: { title: "Asha" },
      at: { line: 2, column: 9 },
      children: [
        { tag: "h2", children: ["Asha"] },
        { tag: "button", click: 0, children: ["Try ", "6"] },
      ],
    },
  });
  expect(JSON.parse(JSON.stringify(result))).toEqual(result);
  expect(result).not.toHaveProperty("interaction");
  const clicked = interpret({ source: sample, click: 0 });
  expect(clicked).toMatchObject({
    ok: true,
    interaction: { click: 0, value: 7 },
  });
  expect(interpret({ source: sample, click: 0 })).toEqual(clicked);
});
test("conditionals, boolean children, entities and string interpolation", () => {
  const source = `const App=()=> <p>{false}{null}{true && "Hi "}{2===2?"there":"no"} &amp; {"score "+3}</p>`;
  expect(interpret({ source })).toMatchObject({
    ok: true,
    root: { children: ["Hi ", "there", " & ", "score 3"] },
  });
});
test("only enabled buttons can be clicked and repeated children receive separate IDs", () => {
  const source = `function App(){const item=<button onClick={()=>4}>Test</button>;return <div><button disabled onClick={()=>1}/>{item}{item}</div>}`;
  expect(interpret({ source, click: 1 })).toMatchObject({
    ok: true,
    interaction: { value: 4 },
    root: { children: [{ tag: "button" }, { click: 0 }, { click: 1 }] },
  });
  for (const click of [2, -1, 0.5, Infinity])
    expect(interpret({ source, click })).toMatchObject({
      ok: false,
      error: { kind: "interaction" },
    });
});
test("syntax and binding diagnostics use one-based source locations", () => {
  expect(
    interpret({ source: "function App(){\n  return <p>{unknown}</p>\n}" }),
  ).toMatchObject({
    ok: false,
    error: { kind: "binding", at: { line: 2, column: 14 } },
  });
  expect(interpret({ source: "const App=()=> (\n <p></span>)" })).toMatchObject(
    { ok: false, error: { kind: "syntax", at: { line: 2, column: 5 } } },
  );
});
test.each([
  'import React from "react"; const App=()=> <div/>',
  "function App(){while(true){} return <p/>}",
  "const App=()=> <script/>",
  'const App=()=> <div dangerouslySetInnerHTML="no"/>',
  'const App=()=> <img src="remote"/>',
  "const App=()=> <div {...props}/>",
  'const App=()=> <button onClick="alert(1)"/>',
  "const App=()=> <button onClick={()=>localStorage.clear()}/>",
  'const App=()=> <p>{false && fetch("remote")}</p>',
  "function Other(){return document.body} const App=()=> <p/>",
  "function App(props){return <p>{props.constructor}</p>}",
  'function App(props){return <p>{props["title"]}</p>}',
  'const App=()=> <p>{import("module")}</p>',
  "const App=()=> <Missing/>",
  "const App=()=> <p>{globalThis}</p>",
  "function App(){const x=0;return <button onClick={()=>x++}/>} ",
  "const App=()=> <p>{useState(0)}</p>",
])("rejects unsupported source: %s", (source) => {
  const result = interpret({ source });
  expect(result.ok).toBe(false);
  if (!result.ok)
    expect(["unsupported", "binding"]).toContain(result.error.kind);
});
test.each(
  [
    " ".repeat(limits.source + 1),
    "const App=()=> <App/>",
    "const App=()=> <div>" + "<p/>".repeat(limits.elements) + "</div>",
    "const App=()=> <div>" + "<p>".repeat(100) + "</p>".repeat(100) + "</div>",
    'function App(){const x="' +
      "x".repeat(9000) +
      '";return <p>{x+x+x+x}</p>}',
    "const App=()=> <p>" + "{1}".repeat(2200) + "</p>",
    Array.from(
      { length: limits.components },
      (_, i) => "const C" + i + "=()=> <p/>;",
    ).join("") + "const App=()=> <p/>",
  ].map((source, index) => ({ index, source })),
)("bounded case $index", ({ source }) => {
  expect(interpret({ source })).toMatchObject({
    ok: false,
    error: { kind: "limit" },
  });
});

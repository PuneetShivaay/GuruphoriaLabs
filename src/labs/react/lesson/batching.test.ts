import { test, expect } from "vitest";
import { interpret } from "../engine/interpret";
import {
  counterResult,
  counterSource,
  readFrame,
  explainFrame,
} from "./batching";

function lesson(source: string, clicks = [0]) {
  const result = counterResult(interpret({ source, clicks }));
  if (!result.ok) throw new Error(result.error.message);
  return result.trace;
}
test.each(["replacement", "functional"] as const)(
  "%s separates snapshot, pending state and committed text",
  (strategy) => {
    const trace = lesson(counterSource(strategy));
    const frames = trace.map((_, index) => readFrame(trace, index));
    const expected = strategy === "functional" ? 3 : 1;
    expect(frames[0]?.display).toBeUndefined();
    expect(frames[5]).toMatchObject({
      snapshot: 0,
      pending: undefined,
      display: "0",
    });
    expect(frames[5]?.queue).toHaveLength(3);
    expect(frames.slice(6, 9).map((frame) => frame.pending)).toEqual(
      strategy === "functional" ? [1, 2, 3] : [1, 1, 1],
    );
    expect(frames[9]).toMatchObject({
      snapshot: 0,
      pending: expected,
      display: "0",
      event: { phase: "render" },
    });
    expect(frames[10]?.display).toBe(String(expected));
    expect(readFrame(trace, 2).queue).toEqual([]);
    for (const frame of frames) {
      expect(explainFrame(frame, "en")).toHaveLength(2);
      expect(explainFrame(frame, "hi-Latn")).toHaveLength(2);
    }
  },
);
test("a second click starts with the last commit and an empty queue", () => {
  const trace = lesson(counterSource("functional", 4), [0, 0]);
  const index = trace.map((event) => event.phase).lastIndexOf("event");
  expect(readFrame(trace, index)).toMatchObject({
    snapshot: 4,
    queue: [],
    applied: [],
    display: "4",
    clicks: 2,
  });
  expect(readFrame(trace, trace.length - 1).display).toBe("8");
});
test("unchanged state keeps the previous output", () => {
  const trace = lesson(
    counterSource("replacement", 2).replaceAll("count + 1", "count"),
  );
  expect(readFrame(trace, trace.length - 1)).toMatchObject({
    display: "0",
    pending: 0,
    event: { phase: "unchanged" },
  });
});
test("invalid counter templates cannot supply arbitrary preview trees", () => {
  for (const source of [
    counterSource("replacement").replaceAll("count", "value"),
    counterSource("functional").replace("{count}", "<span>{count}</span>"),
    "function App(){return <button>Missing</button>}",
  ]) {
    expect(counterResult(interpret({ source, click: 0 })).ok).toBe(false);
  }
});
test("a middle replacement overwrites pending work", () => {
  const trace = lesson(counterSource("mixed"));
  expect(
    trace
      .filter((event) => event.phase === "apply")
      .map((event) => event.after),
  ).toEqual([1, 1, 2]);
  expect(readFrame(trace, trace.length - 1).display).toBe("2");
});

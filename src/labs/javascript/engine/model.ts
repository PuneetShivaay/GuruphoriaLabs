import type { Node } from "acorn";

export const limits = {
  source: 12000,
  nesting: 48,
  calls: 24,
  steps: 1000,
  string: 2048,
  trace: 1_000_000,
} as const;

export type Position = { line: number; column: number };
export type Range = { start: Position; end: Position };
export function range(node: Node): Range {
  const { start, end } = node.loc!;
  return {
    start: { line: start.line, column: start.column + 1 },
    end: { line: end.line, column: end.column + 1 },
  };
}
export type Diagnostic = {
  kind: "syntax" | "unsupported" | "runtime" | "limit" | "cancelled";
  message: string;
  at: Position;
};
export class SimulationError extends Error {
  constructor(readonly diagnostic: Diagnostic) {
    super(diagnostic.message);
  }
}
export function fail(
  kind: Diagnostic["kind"],
  message: string,
  at: Position = { line: 1, column: 1 },
): never {
  throw new SimulationError({ kind, message, at });
}
export type Primitive = number | string | boolean | undefined;
export type PromiseRef = Readonly<{ promiseId: number }>;
export type Value = Primitive | PromiseRef;
export type LoopState = {
  now: number;
  timers: { id: number; due: number; eligible: boolean }[];
  tasks: number[];
  microtasks: { from: number; to: number; continuation?: string }[];
  promises: { id: number; state: "pending" | "fulfilled"; value: Primitive }[];
};
export type Frame = { id: number; name: string; locals: Record<string, Value> };
export type Event =
  | { key: "suspend" | "resume"; name: string; id: number }
  | { key: "scriptEnd" | "advance" }
  | {
      key:
        | "timer"
        | "eligible"
        | "queued"
        | "task"
        | "resolved"
        | "pending"
        | "microtask";
      id: number;
    }
  | { key: "start" | "finish" | "evaluate" }
  | { key: "call"; name: string }
  | { key: "return"; name: string; value: Value }
  | { key: "bind"; name: string; value: Value }
  | { key: "log"; values: Value[] };
export type Step = {
  loop?: LoopState;
  source: Range;
  event: Event;
  stack: Frame[];
  output: Value[][];
};
export type Result =
  { ok: true; steps: Step[] } | { ok: false; error: Diagnostic };

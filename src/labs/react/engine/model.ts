export const limits = {
  source: 20_000,
  syntaxDepth: 48,
  components: 32,
  callDepth: 24,
  steps: 4000,
  clicks: 100,
  traceCharacters: 500000,
  elements: 256,
  outputCharacters: 32000,
  timeoutMs: 3000,
} as const;

export type Position = { line: number; column: number };
export type Scalar = string | number | boolean | null;
export type PreviewElement = {
  tag: string;
  attributes: Record<string, Scalar>;
  children: (string | PreviewElement)[];
  at: Position;
  click?: number;
};
export type Request = {
  cart?: boolean;
  source: string;
  click?: number;
  clicks?: readonly number[];
  strictEffects?: boolean;
  unmount?: boolean;
};
export type EffectEvent = {
  phase: "setup" | "cleanup" | "skip";
  reason: "mount" | "changed" | "always" | "stable" | "unmount" | "strict";
  component: string;
  slot: number;
  dependencies: Scalar[] | null;
  title: string;
  intervals: { id: number; delay: number }[];
  at: Position;
};
export type StateSnapshot = {
  component: string;
  state: Record<string, Scalar>;
};
export type TraceEvent = (
  | EffectEvent
  | { phase: "memo" | "unmount"; component: string }
  | {
      phase: "render";
      snapshot: StateSnapshot;
      props: Record<string, Scalar>;
      locals: Record<string, Scalar>;
    }
  | { phase: "commit"; root: PreviewElement }
  | { phase: "event"; click: number; snapshot: StateSnapshot }
  | {
      phase: "queue";
      component: string;
      state: string;
      update: "replace";
      value: Scalar;
    }
  | { phase: "queue"; component: string; state: string; update: "functional" }
  | {
      phase: "apply";
      component: string;
      state: string;
      before: Scalar;
      after: Scalar;
    }
  | { phase: "unchanged" }
) & { at: Position };
export type FailureKind =
  | "syntax"
  | "unsupported"
  | "binding"
  | "limit"
  | "interaction"
  | "cancelled"
  | "timeout"
  | "worker";
export type Failure = {
  ok: false;
  error: { kind: FailureKind; message: string; at: Position };
};
export type Result =
  | Failure
  | {
      ok: true;
      trace: TraceEvent[];
      root: PreviewElement;
      steps: number;
      interaction?: { click: number; value: Scalar };
    };
export function failure(
  kind: FailureKind,
  message: string,
  at: Position = { line: 1, column: 1 },
): Failure {
  return { ok: false, error: { kind, message, at } };
}
export function checkRequest(request: Request): Failure | undefined {
  if (typeof request?.source !== "string")
    return failure("syntax", "Provide a JSX source string.");
  if (request.source.length > limits.source)
    return failure("limit", "Shorten the source to 20,000 characters.");
  for (const flag of [request.strictEffects, request.unmount, request.cart])
    if (flag !== undefined && typeof flag !== "boolean")
      return failure("interaction", "Use boolean lifecycle options.");
  if (
    request.clicks !== undefined &&
    (!Array.isArray(request.clicks) || request.click !== undefined)
  )
    return failure(
      "interaction",
      "Choose a single click or a replay sequence.",
    );
  const clicks =
    request.clicks ?? (request.click === undefined ? [] : [request.click]);
  if (clicks.length > limits.clicks)
    return failure("limit", "Use at most 100 interactions.");
  for (const click of clicks)
    if (!Number.isSafeInteger(click) || click < 0 || click >= limits.elements)
      return failure("interaction", "Choose a button in this example.");
}

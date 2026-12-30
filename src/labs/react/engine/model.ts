export const limits = {
  source: 20_000,
  syntaxDepth: 48,
  components: 32,
  callDepth: 24,
  steps: 4000,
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
export type Request = { source: string; click?: number };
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
  if (
    request.click !== undefined &&
    (!Number.isSafeInteger(request.click) ||
      request.click < 0 ||
      request.click >= limits.elements)
  )
    return failure("interaction", "Choose a button in this example.");
}

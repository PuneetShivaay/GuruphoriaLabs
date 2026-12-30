import { afterEach, expect, test, vi } from "vitest";
import { runExample } from "./client";
import { limits } from "./model";
const request = { source: "const App=()=> <p/>" };
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
test("oversized and cancelled work never creates a worker", async () => {
  const factory = vi.fn();
  vi.stubGlobal("Worker", factory);
  await expect(runExample(request, AbortSignal.abort())).resolves.toMatchObject(
    { error: { kind: "cancelled" } },
  );
  await expect(
    runExample({ source: "x".repeat(limits.source + 1) }),
  ).resolves.toMatchObject({ error: { kind: "limit" } });
  expect(factory).not.toHaveBeenCalled();
});
test("stalled workers terminate on timeout", async () => {
  vi.useFakeTimers();
  const terminate = vi.fn();
  vi.stubGlobal(
    "Worker",
    class {
      terminate = terminate;
      postMessage() {}
    },
  );
  const result = runExample(request);
  await vi.advanceTimersByTimeAsync(limits.timeoutMs);
  await expect(result).resolves.toMatchObject({ error: { kind: "timeout" } });
  expect(terminate).toHaveBeenCalledOnce();
});
test("worker startup failures produce a recoverable diagnostic", async () => {
  vi.stubGlobal(
    "Worker",
    class {
      constructor() {
        throw new Error("Unavailable");
      }
    },
  );
  await expect(runExample(request)).resolves.toMatchObject({
    error: { kind: "worker" },
  });
});

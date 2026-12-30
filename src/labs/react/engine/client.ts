import {
  checkRequest,
  failure,
  limits,
  type Request,
  type Result,
} from "./model";

// A fresh worker per run makes cancellation independent of parser cooperation.
export function runExample(
  request: Request,
  signal?: AbortSignal,
): Promise<Result> {
  const invalid = checkRequest(request);
  if (invalid) return Promise.resolve(invalid);
  const cancelled = () => failure("cancelled", "Run cancelled.");
  if (signal?.aborted) return Promise.resolve(cancelled());
  return new Promise((resolve) => {
    let worker: Worker | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    function finish(result: Result) {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      worker?.terminate();
      resolve(result);
    }
    function abort() {
      finish(cancelled());
    }
    function failed() {
      finish(failure("worker", "Worker unavailable. Try running again."));
    }
    try {
      worker = new Worker(new URL("./worker.ts", import.meta.url), {
        type: "module",
      });
      worker.onmessage = (event: MessageEvent<Result>) => finish(event.data);
      worker.onmessageerror = failed;
      worker.onerror = failed;
      signal?.addEventListener("abort", abort, { once: true });
      timer = setTimeout(
        () =>
          finish(failure("timeout", "Run timed out. Simplify the example.")),
        limits.timeoutMs,
      );
      worker.postMessage({
        source: request.source,
        cart: request.cart,
        click: request.click,
        clicks: request.clicks,
        strictEffects: request.strictEffects,
        unmount: request.unmount,
      });
    } catch {
      failed();
    }
  });
}

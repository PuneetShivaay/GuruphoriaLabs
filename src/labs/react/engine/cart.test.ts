import { expect, test } from "vitest";
import { cartSource } from "./cart";
import { interpret } from "./interpret";
test("cart accepts bounded quantities and preserves previous snapshots", () => {
  for (const action of ["replace", "append", "mutate"] as const) {
    const source = cartSource(action, 3, 4);
    const response = interpret({ source, cart: true, click: 0 });
    if (!response.ok) throw Error(response.error.message);
    expect(response.trace[0]).toMatchObject({
      snapshot: { state: { qty: 3, cart: "A" } },
    });
    expect(response.root.children[0]).toBe(
      action === "append"
        ? "Items 2 / First 3"
        : action === "replace"
          ? "Items 1 / First 7"
          : "Items 1 / First 3",
    );
    expect(response.trace.at(-1)?.phase).toBe(
      action === "mutate" ? "unchanged" : "commit",
    );
  }
});
test("cart refuses unrelated operations and unsupported input", () => {
  const source = cartSource("replace");
  for (const input of [
    source + ";alert(1)",
    cartSource("append", 100),
    cartSource("mutate", 1, 0),
    source.replace("qty", "other"),
  ]) {
    expect(interpret({ source: input, cart: true }).ok).toBe(false);
  }
  expect(interpret({ source, cart: true, clicks: [0, 0] }).ok).toBe(false);
  expect(interpret({ source, click: 0 }).ok).toBe(false);
});

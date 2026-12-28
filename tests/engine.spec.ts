import { test, expect } from "@playwright/test";
import { simulate } from "../src/labs/javascript/engine/simulate";

// Only this fixed, reviewed fixture runs in Chrome. Never pass editor input here.
function trustedExample() {
  function addOne(value: number) {
    console.log(value);
    return value + 1;
  }
  function outer(value: number) {
    return addOne(value) * 2;
  }
  console.log(outer(3));
}

test("compare the simulator with native Chrome on a trusted nested call", async ({
  page,
}) => {
  const observed: string[] = [];
  page.on("console", (message) => observed.push(message.text()));
  await page.evaluate(trustedExample);
  const result = await simulate(
    trustedExample.toString() + "\ntrustedExample();",
  );
  if (!result.ok) throw new Error(result.error.message);
  expect(observed).toEqual(["3", "8"]);
  expect(result.steps.at(-1)?.output.map((row) => row.join(" "))).toEqual(
    observed,
  );
});

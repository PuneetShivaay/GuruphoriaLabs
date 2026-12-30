// Test-only React oracle. No learner source enters this module.
import { createElement, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

export function measureCounter(functional: boolean) {
  const container = document.createElement("div");
  const root = createRoot(container);
  function Counter() {
    const [count, setCount] = useState(0);
    function increment() {
      for (let index = 0; index < 3; index++) {
        if (functional) setCount((previous) => previous + 1);
        else setCount(count + 1);
      }
    }
    return createElement("button", { onClick: increment }, count);
  }
  try {
    flushSync(() => root.render(createElement(Counter)));
    const values = [container.textContent];
    for (let index = 0; index < 2; index++) {
      flushSync(() => container.querySelector("button")!.click());
      values.push(container.textContent);
    }
    return values;
  } finally {
    root.unmount();
  }
}

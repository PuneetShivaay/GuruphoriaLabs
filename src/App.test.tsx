import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { App } from "./App";

test("renders the product name as the primary heading", () => {
  const markup = renderToStaticMarkup(<App />);
  expect(markup).toContain("<h1>GuruphoriaLabs</h1>");
});

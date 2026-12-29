import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import { App } from "./App";
import { published } from "./features/catalogue/catalogue";

function render(path: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
test("home uses the product name and approved tagline", () => {
  const html = render("/");
  expect(html).toContain("Guruphoria");
  expect(html).toContain("Experiment with it.");
});
test.each(published)("direct entry to $name lesson", (topic) => {
  expect(render(topic.url)).toContain(topic.title.en);
});
test("unknown lessons offer a route home", () => {
  expect(render("/labs/javascript/promises/bogus")).toContain("Return home");
});

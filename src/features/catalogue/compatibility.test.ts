import { expect, test } from "vitest";
import { published } from "./catalogue";

test("preserve v1 lesson routes, guest IDs and example keys in path order", () => {
  expect(
    published.map(({ url, content }) =>
      [url, content.id, ...content.examples.map((e) => e.id)].join(" "),
    ),
  ).toMatchSnapshot();
});

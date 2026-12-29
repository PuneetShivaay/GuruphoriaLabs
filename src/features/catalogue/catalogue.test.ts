import { expect, test } from "vitest";
import { featuredFor, journey, minutes, published } from "./catalogue";
test("previews stay out of estimates and cannot be featured", () => {
  expect(published).toHaveLength(15);
  expect(
    ["call-stack", "event-loop", "promises", "async-await"].map(
      (slug) => published.filter((p) => p.slug === slug).length,
    ),
  ).toEqual([3, 4, 4, 4]);
  for (const values of [
    published.map((p) => p.content.id),
    published.map((p) => p.key),
    published.map((p) => p.url),
  ])
    expect(new Set(values).size).toBe(15);
  expect(minutes).toBe(77);
  expect(featuredFor("event-loop").example.id).toBe("timer");
  expect(featuredFor("async-await").example.id).toBe("await-resume");
  expect(() => featuredFor("unpublished")).toThrow();
});
test("resume unfinished work, recommend the next lesson, then revisit", () => {
  const ids = published.map((item) => item.content.id);
  const last = { id: ids[7]!, step: 5 };
  expect(journey([], last)).toMatchObject({
    step: 5,
    next: { slug: "promises" },
  });
  expect(journey([last.id, last.id, "retired"], last)).toMatchObject({
    count: 1,
    step: 0,
    next: { slug: "call-stack" },
  });
  expect(journey(ids.slice(0, 11))).toMatchObject({
    done: false,
    next: { slug: "async-await" },
  });
  expect(journey(ids, last)).toMatchObject({ done: true, count: 15, step: 0 });
});

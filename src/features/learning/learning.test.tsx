import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import { Classroom } from "../teacher/Classroom";
import { Guidance } from "./Guidance";
import { ModeSelector } from "./LessonNavigation";

const title = { en: "Sample", "hi-Latn": "Namuna" };
const lesson = {
  key: "sample",
  name: "Sample",
  title,
  url: "/labs/sample/topic/one",
  content: {
    examples: ["intro", "practice"].map((id, index) => ({
      id,
      name: title,
      required: index === 0,
    })),
  },
};

function renderSession(search: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[lesson.url + search]}>
      <Classroom
        initial={lesson}
        lessons={[lesson]}
        language="en"
        learner={() => "private learner session"}
        teacher={(selected, language, session) => (
          <span>
            {selected.key}:{language}:{session.choice}
          </span>
        )}
      />
    </MemoryRouter>,
  );
}
test("a direct teaching link selects a lab-supplied example without mounting learner content", () => {
  expect(renderSession("")).toContain("private learner session");
  const direct = renderSession("?teach=practice&lang=hi-Latn");
  expect(direct).toContain("sample:hi-Latn:1");
  expect(direct).not.toContain("private learner session");
  expect(renderSession("?teach=missing&lang=unknown")).toContain("sample:en:0");
});
test("a lab can offer a subset of modes with a localized group label", () => {
  const modes = renderToStaticMarkup(
    <ModeSelector
      modes={["Learn", "Experiment"]}
      original
      mode="Learn"
      language="hi-Latn"
      onChange={() => {}}
    />,
  );
  expect(modes).toContain("Seekhne ka mode");
  expect(modes).toContain('aria-pressed="true"');
  expect(modes).not.toContain("Predict");
});
test("diagnostics replace guidance and escape source text", () => {
  const alert = renderToStaticMarkup(
    <Guidance
      language="hi-Latn"
      diagnostic={{ at: { line: 4, column: 2 }, message: "<sample>" }}
    >
      hidden answer
    </Guidance>,
  );
  expect(alert).toContain('role="alert"');
  expect(alert).toContain("Code check karo · Line 4, column 2");
  expect(alert).toContain("&lt;sample&gt;");
  expect(alert).not.toContain("hidden answer");
});

import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { QRCodeSVG } from "qrcode.react";
import { z } from "zod";
import type { Language } from "../../../content";
import { changeReact, useGuest } from "../../../features/history/store";
import { limits, type Result } from "../engine/model";
import { runExample } from "../engine/client";
import { classLessons, classRequest, type ClassLesson } from "./classMaterials";
import { LessonEditor } from "./LessonShell";
import { outcome, savedExperiment, type RunSettings } from "./experiments";

const practice = z.strictObject({
  version: z.literal(1),
  kind: z.literal("react-experiment"),
  scope: z.string().max(40),
  source: z.string().min(1).max(limits.source),
  calls: z.int().min(2).max(4).nullable(),
  clicks: z.int().min(1).max(limits.clicks).optional(),
});
type Practice = z.infer<typeof practice>;
function parse(text: string) {
  if (text.length > 150000) throw Error();
  const data = practice.parse(JSON.parse(text));
  const lesson = classLessons.find((l) =>
    l.content.examples.some(
      (example, i) =>
        data.scope ===
        "react:" + l.key + ":" + (l.key === "5" ? example.id : i),
    ),
  );
  if (
    !lesson ||
    (lesson.key === "5") !== (data.calls !== null) ||
    (lesson.key !== "5" && data.clicks !== undefined)
  )
    throw Error();
  return { lesson, data };
}

export function SharePractice({
  current,
  language,
}: {
  current: RunSettings & { scope: string };
  language: Language;
}) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const en = language === "en";
  const [expanded, setExpanded] = useState(false);
  const [include, setInclude] = useState(false);
  const [notice, setNotice] = useState("");
  const { source, calls, scope, clicks } = current;
  const json = JSON.stringify({
    kind: "react-experiment",
    version: 1,
    scope,
    source,
    calls,
    ...(include && calls !== null ? { clicks } : {}),
  });
  const link =
    location.origin + pathname + "#practice=" + encodeURIComponent(json);
  const valid = source.length > 0 && source.length <= limits.source;
  async function open(file: File) {
    try {
      if (file.size > 150000) throw Error();
      const { lesson, data } = parse(await file.text());
      navigate(lesson.url + "#practice-file", { state: data });
    } catch {
      setNotice(en ? "Invalid experiment file." : "Experiment file galat hai.");
    }
  }
  return (
    <details
      className="practice-share"
      onToggle={(e) => setExpanded(e.currentTarget.open)}
    >
      <summary>{en ? "Share & import" : "Share aur import"}</summary>
      <p>
        {en
          ? "Anyone with the link can read this JSX. Encoding is public. Notes, scores and personal history stay private."
          : "Link se sab code padh sakte hain. Notes, score aur history private hain."}
      </p>
      {calls !== null && (
        <label>
          <input
            type="checkbox"
            checked={include}
            onChange={(e) => setInclude(e.target.checked)}
          />{" "}
          {en ? "Include clicks" : "Clicks jodo"} ({clicks})
        </label>
      )}
      <pre>
        {scope} · {calls ?? "JSX"} ·{" "}
        {include && calls !== null ? clicks : "default"} clicks{"\n"}
        {source}
      </pre>
      {valid && (
        <>
          {link.length <= 8000 ? (
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(link);
                  setNotice(en ? "Link copied" : "Link copy hua");
                } catch {
                  setNotice(en ? "Use the file instead." : "File use karo.");
                }
              }}
            >
              {en ? "Copy experiment link" : "Link copy karo"}
            </button>
          ) : (
            <p>
              {en
                ? "Too long for a link. Download the file."
                : "Link lamba hai. File lo."}
            </p>
          )}
          <a
            download="React.guruphoria.json"
            href={
              "data:application/json;charset=utf-8," + encodeURIComponent(json)
            }
          >
            {en ? "Download experiment" : "Experiment download karo"}
          </a>
          {expanded && link.length <= 1800 && (
            <QRCodeSVG value={link} marginSize={4} title="React experiment" />
          )}
        </>
      )}
      <label>
        {en ? "Import experiment" : "Experiment kholo"}{" "}
        <input
          type="file"
          accept=".json"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void open(file);
          }}
        />
      </label>
      <small>{notice}</small>
    </details>
  );
}

export function PracticePreview({
  lesson,
  language,
}: {
  lesson: ClassLesson;
  language: Language;
}) {
  const { hash, state } = useLocation();
  let parsed;
  try {
    if (hash.length > 8000) throw Error();
    parsed = parse(
      hash === "#practice-file"
        ? JSON.stringify(state)
        : decodeURIComponent(hash.slice("#practice=".length)),
    );
    if (parsed.lesson.key !== lesson.key) throw Error();
  } catch {
    return (
      <section role="alert">
        {language === "en"
          ? "Invalid React experiment."
          : "Experiment galat hai."}{" "}
        <Link to={lesson.url}>React Lab</Link>
      </section>
    );
  }
  return <Sandbox data={parsed.data} language={language} lesson={lesson} />;
}

function Sandbox({
  data,
  lesson,
  language,
}: {
  data: Practice;
  lesson: ClassLesson;
  language: Language;
}) {
  const en = language === "en";
  const [source, edit] = useState(data.source);
  const [job, setJob] = useState<string | null>(null);
  const [result, setResult] = useState<Result>();
  const [saved, setSaved] = useState(false);
  const { pending, temporary, full } = useGuest();
  const clicks = data.clicks ?? lesson.clicks;
  useEffect(() => {
    if (job === null) return;
    const controller = new AbortController();
    void runExample(
      { ...classRequest(lesson, job), clicks: Array<number>(clicks).fill(0) },
      controller.signal,
    ).then((value) => {
      if (!controller.signal.aborted) setResult(value);
    });
    return () => controller.abort();
  }, [lesson, job, clicks]);
  return (
    <article className="workbench batching">
      <h1>{lesson.name}</h1>
      <p>
        {en
          ? "Shared experiment · Changes stay here until you save."
          : "Shared experiment · Save karne tak badlaav yahin rahenge."}{" "}
        · {clicks} clicks
      </p>
      <section className="source">
        <LessonEditor
          initial={source}
          label="JSX"
          readOnly={false}
          invalid={result?.ok === false}
          line={undefined}
          onEdit={(text) => {
            edit(text);
            setJob(null);
            setSaved(false);
            setResult(undefined);
          }}
        />
      </section>
      <div className="learner-tools">
        <button disabled={!source.trim()} onClick={() => setJob(source)}>
          {en ? "Run" : "Chalao"}
        </button>
        <button
          disabled={saved || !source.trim() || source.length > limits.source}
          onClick={() => {
            const row = savedExperiment.parse({
              version: 1,
              scope: data.scope,
              source,
              clicks,
              calls: data.calls,
              id: crypto.randomUUID(),
              at: Date.now(),
              name: lesson.name.slice(0, 64),
              note: "",
            });
            setSaved(changeReact((h) => ({ ...h, saves: [row, ...h.saves] })));
          }}
        >
          {en ? "Save as Mine" : "Apna save karo"}
        </button>
        <Link to={lesson.url}>React Lab</Link>
        <Link to="/progress">{en ? "My progress" : "Meri progress"}</Link>
      </div>
      {result && <pre>{outcome(result, language)}</pre>}
      {full || temporary ? (
        <p>
          {en
            ? "Session only · Export your work"
            : "Sirf session · Export karo"}
        </p>
      ) : (
        saved &&
        !pending && (
          <p>{en ? "Saved to My progress" : "Progress mein save hua"}</p>
        )
      )}
    </article>
  );
}

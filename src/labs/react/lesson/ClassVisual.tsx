import { useEffect, useState } from "react";
import type { Language } from "../../../content";
import { BatchDiagram } from "./BatchDiagram";
import { EffectDiagram } from "./EffectDiagram";
import { RenderDiagram } from "./RenderDiagram";
import { readFrame, counterResult } from "./batching";
import { inspectFrame } from "./frames";
import { runExample } from "../engine/client";
import type { Result, TraceEvent } from "../engine/model";
import { classRequest, type ClassLesson } from "./classMaterials";
import { outcome } from "./experiments";

export function ClassVisual({
  lesson,
  language,
  trace,
  index,
}: {
  lesson: ClassLesson;
  language: Language;
  trace: TraceEvent[];
  index: number;
}) {
  const frame = inspectFrame(trace, index, language);
  if (!frame) return null;
  if (lesson.key === "5")
    return (
      <BatchDiagram
        frame={readFrame(trace, index)}
        language={language}
        canClick={false}
        interact={() => {}}
      />
    );
  if (lesson.model === "timer" || lesson.model === "title")
    return (
      <EffectDiagram
        frame={frame}
        language={language}
        timer={lesson.model === "timer"}
        click={undefined}
      />
    );
  return (
    <RenderDiagram
      frame={frame}
      language={language}
      total={lesson.clicks}
      click={undefined}
    />
  );
}

export function useClassRun(
  lesson: ClassLesson,
  job: { source: string } | null,
) {
  const [finished, setFinished] = useState<{
    job: typeof job;
    result: Result;
  }>();
  useEffect(() => {
    if (!job) return;
    const controller = new AbortController();
    void runExample(classRequest(lesson, job.source), controller.signal).then(
      (response) => {
        if (!controller.signal.aborted)
          setFinished({
            job,
            result: lesson.key === "5" ? counterResult(response) : response,
          });
      },
    );
    return () => controller.abort();
  }, [job, lesson]);
  return finished && finished.job === job ? finished.result : undefined;
}
export function ClassComparison({
  lesson,
  language,
  source,
  visible,
}: {
  lesson: ClassLesson;
  language: Language;
  source: string;
  visible: boolean;
}) {
  const [job] = useState({ source });
  const result = useClassRun(lesson, job);
  return (
    <section className="surface class-comparison">
      <pre>{source}</pre>
      {visible && result && <p>{outcome(result, language)}</p>}
    </section>
  );
}

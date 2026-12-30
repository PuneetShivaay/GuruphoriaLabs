import { useState } from "react";
import type { Language } from "../../../content";
import { scores } from "../../../features/prediction/scoring";
import { useReview } from "./review";
import { assessments, scoreModule } from "./assessments";
import "./review.css";

type Props = { id: string; language: Language };
export function SelfRating({ id, language }: Props) {
  const { ratings, rate } = useReview();
  const en = language === "en";
  return (
    <div className="review-actions">
      {(["ready", "practice"] as const).map((value) => (
        <button
          key={value}
          aria-pressed={ratings[id] === value}
          onClick={() => rate(id, value)}
        >
          {value === "ready"
            ? en
              ? "I can explain this"
              : "Main samjha sakta hoon"
            : en
              ? "Review again"
              : "Phir padhna hai"}
        </button>
      ))}
    </div>
  );
}

export function ReviewPanel({ id, language }: Props) {
  const { attempts, results, ratings } = useReview();
  const en = language === "en";
  const index = Math.floor((Number(id) - 1) / 2);
  const history = results[index] ?? [];
  const first = scores(attempts);
  const latest = new Map(
    attempts.map((attempt) => [attempt.id, attempt.difference]),
  );
  const correct = [...latest.values()].filter((diff) => diff === -1).length;
  const ready = Object.values(ratings).filter(
    (value) => value === "ready",
  ).length;
  return (
    <section className="surface course-review">
      <h2>{en ? "Proficiency" : "Taiyaari"}</h2>
      <p>
        {en ? "Predictions" : "Andaaze"} · {first.total}/30{" "}
        {en ? "answered" : "kiye"}
        {first.total > 0 && (
          <>
            {" "}
            · {en ? "First try" : "Pehli baar"} {first.correct}/{first.total} ·{" "}
            {en ? "Latest" : "Abhi"} {correct}/{first.total} ·{" "}
            {en ? "Retries" : "Dobara"} {first.retries}
          </>
        )}
      </p>
      <p>
        {en ? "Interviews ready" : "Interview ke liye taiyaar"} · {ready}/10 ·{" "}
        {en ? "Modules at 80% or higher" : "80% ya zyada waale modules"} ·{" "}
        {
          Object.values(results).filter((values) => (values.at(-1) ?? 0) >= 4)
            .length
        }
        /5
      </p>
      <details>
        <summary>
          Module {index + 1} · {en ? "Optional assessment" : "Apni jaanch"}{" "}
          {history.length > 0 && " · " + history.at(-1) + "/5"}
        </summary>
        <p>
          {en
            ? "Five questions. Aim for 4/5 (80%). You can continue at any score."
            : "Paanch sawaal. Lakshya 4/5 (80%). Kisi bhi score par aage ja sakte ho."}
        </p>
        {history.length > 0 && (
          <p>
            {en ? "First" : "Pehla"} {history[0]}/5 · {en ? "Latest" : "Abhi"}{" "}
            {history.at(-1)}/5 · {en ? "Attempts" : "Koshish"} {history.length}
          </p>
        )}
        <Assessment index={index} language={language} />
      </details>
    </section>
  );
}
function Assessment({
  index,
  language,
}: {
  index: number;
  language: Language;
}) {
  const { submit } = useReview();
  const [answers, setAnswers] = useState<number[]>([]);
  const en = language === "en";
  const questions = assessments[index]!;
  const current = questions[answers.length];
  if (!current) {
    const score = scoreModule(index, answers);
    return (
      <div>
        <h3 role="status">
          {score}/5 ·{" "}
          {score >= 4
            ? en
              ? "Target reached"
              : "Lakshya poora"
            : en
              ? "Keep practising"
              : "Practice jaari rakho"}
        </h3>
        <ol>
          {questions.map((item, i) => (
            <li key={i}>
              <strong>{item.prompt[language]}</strong>
              <p>
                {answers[i] === item.correct
                  ? "✓"
                  : (en ? "Your answer · " : "Tumhara jawaab · ") +
                    item.options[answers[i]!] +
                    " → "}{" "}
                {item.options[item.correct]} · {item.why[language]}
              </p>
            </li>
          ))}
        </ol>
        <button onClick={() => setAnswers([])}>
          {en ? "Retake assessment" : "Phir jaancho"}
        </button>
      </div>
    );
  }
  return (
    <div>
      <h3 aria-live="polite">
        {answers.length + 1}/5 ·{" "}
        {en
          ? current.kind
          : { Concept: "Samajh", Predict: "Andaaza", Debug: "Galti dhoondo" }[
              current.kind
            ]}{" "}
        · {current.prompt[language]}
      </h3>
      <div className="review-actions">
        {current.options.map((option, i) => (
          <button
            key={option}
            onClick={() => {
              const next = [...answers, i];
              setAnswers(next);
              if (next.length === questions.length)
                submit(index, scoreModule(index, next));
            }}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

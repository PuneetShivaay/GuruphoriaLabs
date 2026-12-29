import { createContext, useContext, useState, type ReactNode } from "react";
import type { Language } from "../../content";
import { grade, scores, type Attempt, type Question } from "./scoring";
import "./prediction.css";
const History = createContext<{
  attempts: Attempt[];
  record: (lesson: string, a: Attempt) => void;
} | null>(null);
export function Predictions({
  children,
  learner,
}: {
  children: ReactNode;
  learner?: {
    attempts: Attempt[];
    record: (lesson: string, a: Attempt) => void;
  };
}) {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  return (
    <History.Provider
      value={
        learner ?? {
          attempts,
          record: (_, a) => setAttempts((prev) => [...prev, a]),
        }
      }
    >
      {children}
    </History.Provider>
  );
}
export function Score({ language }: { language: Language }) {
  const { attempts } = useContext(History)!;
  const { correct, total, retryCorrect, retries } = scores(attempts);
  if (!total) return null;
  return (
    <p className="prediction-score">
      {language === "en" ? "First attempts" : "Pehli koshish"} · {correct}/
      {total} ({Math.round((100 * correct) / total)}%) ·{" "}
      {language === "en" ? "Retries" : "Dobara sahi"} · {retryCorrect}/{retries}
    </p>
  );
}
export function Prediction({
  question,
  language,
  reveal,
  hideFeedback = false,
  lesson,
  previous,
}: {
  hideFeedback?: boolean;
  lesson: string;
  previous?: Attempt | null;
  question: Question;
  language: Language;
  reveal: (show: boolean, attempt?: Attempt) => void;
}) {
  const { record } = useContext(History)!;
  const [selection, setSelection] = useState<string[]>(
    previous?.selection ?? [],
  );
  const [result, setResult] = useState<Attempt | undefined>(
    previous ?? undefined,
  );
  const { answer, options, why } = question;
  const order = answer.length > 1,
    en = language === "en";
  function choose(value: string) {
    if (!order) setSelection([value]);
    else
      setSelection(
        selection.includes(value)
          ? selection.filter((v) => v !== value)
          : [...selection, value],
      );
  }
  const n = result?.difference ?? -1;
  return (
    <section className="prediction">
      {result ? (
        <>
          {hideFeedback ? (
            <strong>
              {en
                ? "Prediction submitted. Feedback hidden."
                : "Jawab mil gaya. Feedback chhupa hai."}
            </strong>
          ) : (
            <>
              <div role="status">
                <strong>
                  {n === -1
                    ? en
                      ? "Correct!"
                      : "Bilkul sahi!"
                    : en
                      ? `Output ${n + 1}: you chose ${selection[n]}. Expected ${answer[n]}.`
                      : `Output ${n + 1}: tumne ${selection[n]} chuna. Sahi jawab ${answer[n]} hai.`}
                </strong>
                <p>{why[language]}</p>
              </div>
              <Score language={language} />
            </>
          )}
          <button
            onClick={() => {
              setSelection([]);
              setResult(undefined);
              reveal(false);
            }}
          >
            {en ? "Try again" : "Phir koshish karo"}
          </button>
        </>
      ) : (
        <>
          <strong>
            {order
              ? en
                ? "Select each line in console order"
                : "Console ke order mein har line chuno"
              : en
                ? "What will the console print?"
                : "Console mein kya print hoga?"}
          </strong>
          <div className="choices">
            {options.map((value) => {
              const pos = selection.indexOf(value);
              return (
                <button
                  key={value}
                  aria-label={
                    order && pos >= 0 ? `${pos + 1}. ${value}` : value
                  }
                  aria-pressed={pos >= 0}
                  onClick={() => choose(value)}
                >
                  {order && pos >= 0 && <b>{pos + 1}</b>}
                  {value}
                </button>
              );
            })}
          </div>
          <button
            className="submit-answer"
            disabled={selection.length !== answer.length}
            onClick={() => {
              const attempt = grade(question, selection);
              record(lesson, attempt);
              setResult(attempt);
              reveal(true, attempt);
            }}
          >
            {en ? "Check prediction" : "Jawab check karo"}
          </button>
          {order && (
            <button
              disabled={!selection.length}
              onClick={() => setSelection([])}
            >
              {en ? "Clear" : "Hatao"}
            </button>
          )}
        </>
      )}
    </section>
  );
}

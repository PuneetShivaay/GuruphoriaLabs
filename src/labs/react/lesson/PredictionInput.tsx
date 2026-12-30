import { useState } from "react";
import type { Language } from "../../../content";
import type { prediction } from "./predictions";
export function PredictionInput({
  item,
  language,
  submit,
}: {
  item: ReturnType<typeof prediction>;
  language: Language;
  submit: (values: string[]) => void;
}) {
  const [choice, setChoice] = useState<string[]>([]);
  const en = language === "en";
  if (item.kind === "single" || item.kind === "boolean")
    return (
      <div className="choices">
        {item.options.map((value) => (
          <button key={value} onClick={() => submit([value])}>
            {value}
          </button>
        ))}
      </div>
    );
  const typed = item.kind === "typed";
  const ready = typed
    ? !!choice[0]?.trim()
    : choice.length === item.answer.length;
  return (
    <form
      className="prediction-entry"
      onSubmit={(event) => {
        event.preventDefault();
        if (ready) submit(choice.map((value) => value.trim()));
      }}
    >
      {typed ? (
        <input
          aria-label={en ? "Your prediction" : "Tumhara andaaza"}
          autoComplete="off"
          maxLength={40}
          value={choice[0] ?? ""}
          onChange={(event) => setChoice([event.target.value])}
        />
      ) : (
        <div className="review-actions">
          {item.options.map((value) => {
            const selected = choice.includes(value);
            return (
              <button
                key={value}
                type="button"
                aria-pressed={selected}
                disabled={!selected && ready}
                onClick={() =>
                  setChoice(
                    selected
                      ? choice.filter((option) => option !== value)
                      : [...choice, value],
                  )
                }
              >
                {item.kind === "order" && selected
                  ? choice.indexOf(value) + 1 + ". "
                  : ""}
                {value}
              </button>
            );
          })}
        </div>
      )}
      <button type="submit" disabled={!ready}>
        {en ? "Check answer" : "Jawaab jaancho"}
      </button>
    </form>
  );
}

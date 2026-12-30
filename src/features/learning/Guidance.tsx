import type { ReactNode } from "react";
import { Lightbulb } from "lucide-react";
import type { Language } from "../../content";
import { learningLabels } from "./labels";

export function Guidance({
  language,
  diagnostic,
  children,
}: {
  language: Language;
  diagnostic?:
    { message: string; at: { line: number; column: number } } | undefined;
  children: ReactNode;
}) {
  const labels = learningLabels[language];
  return (
    <div
      className={diagnostic ? "guide invalid" : "guide"}
      role={diagnostic ? "alert" : "status"}
      aria-live={diagnostic ? "assertive" : "polite"}
    >
      <Lightbulb size={22} />
      <div>
        {diagnostic ? (
          <>
            <strong>
              {labels.error} · {labels.line} {diagnostic.at.line},{" "}
              {labels.column} {diagnostic.at.column}
            </strong>
            <p>{diagnostic.message}</p>
          </>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

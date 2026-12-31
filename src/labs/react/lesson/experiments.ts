export {
  savedExperiment,
  type RunSettings,
  type SavedExperiment,
} from "../../../features/history/reactHistory";
import { type Result, type FailureKind } from "../engine/model";
import { screenText } from "./frames";
import { effectSnapshot } from "./effectLessons";
import type { Language } from "../../../content";

export function outcome(result: Result, language: Language) {
  if (!result.ok) return result.error.message;
  const en = language === "en";
  const { current, unmounted, title, timers } = effectSnapshot(result.trace);
  const screen = unmounted
    ? en
      ? "Unmounted"
      : "Hata diya"
    : screenText(result.root);
  return [
    screen || "—",
    title && "Title · " + title,
    current && (en ? "Active timers · " : "Chalu timer · ") + timers.length,
    (en ? "Steps · " : "Kadam · ") + result.trace.length,
  ]
    .filter(Boolean)
    .join("\n");
}
export function recoveryHint(kind: FailureKind, language: Language) {
  const en = language === "en";
  if (kind === "syntax")
    return en
      ? "Check matching braces, parentheses and JSX tags near the highlighted line."
      : "Highlight ke paas braces, brackets aur JSX tags milao.";
  if (kind === "interaction")
    return en
      ? "Keep a clickable button with an onClick handler for the recorded clicks."
      : "Clicks ke liye onClick wala button rakho.";
  if (kind === "limit" || kind === "timeout")
    return en
      ? "Shorten the example or reduce the number of updates."
      : "Code chhota karo ya updates kam karo.";
  if (kind === "binding")
    return en
      ? "Check the spelling and scope of each variable."
      : "Variable ki spelling aur scope dekho.";
  return en
    ? "Compare with the original example and restore the last working code if needed."
    : "Original code se milao aur zaroorat ho toh pichhla sahi code lao.";
}

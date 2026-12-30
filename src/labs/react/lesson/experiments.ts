import { z } from "zod";
import { db } from "../../../features/history/database";
import { limits, type Result, type FailureKind } from "../engine/model";
import { screenText } from "./frames";
import { effectSnapshot } from "./effectLessons";
import type { Language } from "../../../content";

export const savedExperiment = z
  .strictObject({
    version: z.literal(1),
    id: z.uuid(),
    scope: z
      .string()
      .regex(
        /^react:(?:[1-46-9]|10):[012]$|^react:5:(replacement|mixed|functional)$/,
      ),
    name: z.string().trim().min(1).max(64),
    note: z.string().max(500),
    at: z.int().min(0).max(8640000000000000),
    source: z.string().min(1).max(limits.source),
    calls: z.int().min(2).max(4).nullable(),
    clicks: z.int().min(0).max(limits.clicks),
  })
  .refine((row) =>
    row.scope.startsWith("react:5:")
      ? row.calls !== null && row.clicks > 0
      : row.calls === null && row.clicks <= 2,
  );
export type SavedExperiment = z.infer<typeof savedExperiment>;
export type RunSettings = Pick<SavedExperiment, "source" | "calls" | "clicks">;
const table = db.table<SavedExperiment, string>("experiments");
// Every explicit save is a new revision. Another tab's work cannot be replaced.
export async function openExperimentStore() {
  await db.open();
}
export async function saveExperiment(row: SavedExperiment) {
  await table.add(savedExperiment.parse(row));
}
export async function loadExperiments(scope: string, clicks: number) {
  const rows = await table.where("scope").equals(scope).toArray();
  return rows
    .flatMap((row) => {
      const parsed = savedExperiment.safeParse(row);
      return parsed.success &&
        parsed.data.scope === scope &&
        (parsed.data.calls !== null || parsed.data.clicks === clicks)
        ? [parsed.data]
        : [];
    })
    .sort((a, b) => b.at - a.at);
}
export async function removeExperiment(id: string, scope: string) {
  await db.transaction("rw", table, async () => {
    const row = savedExperiment.parse(await table.get(id));
    if (row.scope === scope) await table.delete(id);
  });
}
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

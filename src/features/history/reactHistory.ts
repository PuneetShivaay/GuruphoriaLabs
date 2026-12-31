import { z } from "zod";
import { limits } from "../../labs/react/engine/model";
import { learningModes, playbackSpeeds } from "../learning/options";
const experiment = z.strictObject({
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
});
export const savedExperiment = experiment.refine((row) =>
  row.scope.startsWith("react:5:")
    ? row.calls !== null && row.clicks > 0
    : row.calls === null &&
      row.clicks ===
        (["1", "2"].includes(row.scope.split(":")[1]!)
          ? 0
          : row.scope.startsWith("react:3:")
            ? 2
            : 1),
);
export type SavedExperiment = z.infer<typeof savedExperiment>;
export type RunSettings = Pick<SavedExperiment, "source" | "calls" | "clicks">;

const lesson = z.string().regex(/^(?:[1-9]|10)$/);
const draft = experiment
  .omit({ name: true, note: true })
  .extend({
    mode: z.enum(learningModes),
    index: z.int().min(0).max(10000),
    speed: z.number().refine((n) => playbackSpeeds.some((s) => s === n)),
    dirty: z.boolean(),
    source: z.string().max(limits.source),
  })
  .refine(
    (d) =>
      savedExperiment.safeParse({
        version: d.version,
        id: d.id,
        scope: d.scope,
        source: d.source || " ",
        clicks: d.clicks,
        calls: d.calls,
        at: d.at,
        name: "draft",
        note: "",
      }).success,
  );
export type ReactDraft = z.infer<typeof draft>;
export const draftKey = (d: Pick<ReactDraft, "mode" | "scope">) =>
  d.scope + ":" + d.mode;
const event = { uid: z.uuid(), at: experiment.shape.at };
const distinct = <T>(
  schema: z.ZodType<T>,
  key: (row: T) => string,
  max = 500,
) =>
  z
    .array(schema)
    .max(max)
    .refine((rows) => new Set(rows.map(key)).size === rows.length);
export const reactSchema = z
  .strictObject({
    completed: distinct(lesson, (id) => id, 10),
    marks: distinct(
      z.union([lesson, experiment.shape.scope, z.uuid()]),
      (id) => id,
      540,
    ),
    drafts: distinct(draft, draftKey, 90),
    saves: distinct(savedExperiment, (s) => s.id),
    attempts: distinct(
      z.strictObject({
        ...event,
        id: z
          .string()
          .regex(
            /^react-(?:(?:[1-46-9]|10)-(?:guided|practice|mistake)|5-(?:replacement|mixed|functional))$/,
          ),
        selection: z.array(z.string().max(256)).max(32),
        difference: z.int().min(-1).max(31),
        typed: z.boolean().optional(),
      }),
      (a) => a.uid,
      10000,
    ),
    scores: distinct(
      z.strictObject({
        ...event,
        index: z.int().min(0).max(4),
        score: z.int().min(0).max(5),
      }),
      (a) => a.uid,
      10000,
    ),
    ratings: z.record(lesson, z.enum(["ready", "practice"])),
  })
  .refine(
    (h) =>
      h.marks.every(
        (key) =>
          !z.uuid().safeParse(key).success || h.saves.some((s) => s.id === key),
      ) && new Set(h.drafts.map((d) => d.id)).size === h.drafts.length,
  );
export type ReactHistory = z.infer<typeof reactSchema>;
export const blankReact: ReactHistory = {
  completed: [],
  marks: [],
  drafts: [],
  saves: [],
  attempts: [],
  scores: [],
  ratings: {},
};
export function resetReact(h: ReactHistory) {
  return { ...blankReact, marks: h.marks, saves: h.saves };
}
export function mergeReact(local: ReactHistory, incoming: ReactHistory) {
  const saves = [...local.saves],
    drafts = [...local.drafts];
  const marks = new Set(local.marks);
  for (const mark of incoming.marks)
    if (!z.uuid().safeParse(mark).success) marks.add(mark);
  for (const row of incoming.saves) {
    const existing = saves.find((s) => s.id === row.id);
    let id = row.id;
    if (!existing) saves.push(row);
    else if (JSON.stringify(existing) !== JSON.stringify(row)) {
      const matches = saves.find(
        (s) => JSON.stringify({ ...s, id: row.id }) === JSON.stringify(row),
      );
      id = matches?.id ?? crypto.randomUUID();
      if (!matches) saves.push({ ...row, id });
    }
    if (incoming.marks.includes(row.id)) marks.add(id);
  }
  for (const row of incoming.drafts) {
    const current = drafts.find((d) => draftKey(d) === draftKey(row));
    if (!current)
      drafts.push(
        drafts.some((d) => d.id === row.id)
          ? { ...row, id: crypto.randomUUID() }
          : row,
      );
    else if (
      current.source !== row.source ||
      current.clicks !== row.clicks ||
      current.calls !== row.calls
    ) {
      const { id, source, scope, at, version, clicks, calls } = row;
      if (
        source &&
        !saves.some(
          (s) =>
            s.scope === scope &&
            s.source === source &&
            s.calls === calls &&
            s.clicks === clicks,
        )
      )
        saves.push({
          id: saves.some((s) => s.id === id) ? crypto.randomUUID() : id,
          version,
          scope,
          source,
          at,
          clicks,
          calls,
          name: "Recovered " + row.mode,
          note: "",
        });
    }
  }
  function events<T extends { uid: string; at: number }>(
    first: T[],
    second: T[],
  ) {
    return [
      ...new Map([...second, ...first].map((r) => [r.uid, r])).values(),
    ].sort((a, b) => a.at - b.at);
  }
  return {
    marks: [...marks],
    drafts,
    saves,
    completed: [...new Set([...local.completed, ...incoming.completed])],
    ratings: { ...incoming.ratings, ...local.ratings },
    scores: events(local.scores, incoming.scores),
    attempts: events(local.attempts, incoming.attempts),
  };
}

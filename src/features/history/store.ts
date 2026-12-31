import { blankReact, reactSchema, type ReactHistory } from "./reactHistory";
import { db } from "./database";
import { useSyncExternalStore } from "react";
import {
  empty,
  fits,
  historySchema,
  remember,
  type Draft,
  type History,
} from "./model";
import type { Attempt } from "../prediction/scoring";

const profiles = db.table<
  { id: string; revision: number; history: History },
  string
>("profiles");
const id = "guest";
let revision = 0;
let reactRevision = 0;
const reactId = "guest:react";
const reactProfiles = db.table<
  { id: string; revision: number; history: ReactHistory },
  string
>("profiles");
const legacy = db.table("experiments");
let persisted = empty();
export function useReactHistory() {
  return useGuest().history.react ?? blankReact;
}
export function changeReact(update: (h: ReactHistory) => ReactHistory) {
  return changeGuest((h) => ({ ...h, react: update(h.react ?? blankReact) }));
}
export function toggleMark(key: string) {
  changeReact((h) => ({
    ...h,
    marks: h.marks.includes(key)
      ? h.marks.filter((m) => m !== key)
      : [...h.marks, key],
  }));
}
let snapshot = {
  history: empty(),
  settled: empty(),
  temporary: false,
  pending: false,
  full: false,
};
const listeners = new Set<() => void>();
function publish(change: Partial<typeof snapshot>) {
  snapshot = { ...snapshot, ...change };
  listeners.forEach((notify) => notify());
}
const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
};
const read = () => snapshot;
export const useGuest = () => useSyncExternalStore(subscribe, read, read);

export async function loadGuest() {
  try {
    const row = await profiles.get(id);
    revision = row?.revision ?? 0;
    const history = row ? historySchema.parse(row.history) : empty();
    publish({ history, settled: history });
    // Move pre-M26 named versions once, without changing the JavaScript profile.
    const react = await db.transaction("rw", profiles, legacy, async () => {
      const current = await reactProfiles.get(reactId);
      if (current) return current;
      const saves = await legacy.toArray();
      if (!saves.length) return;
      const migrated = {
        id: reactId,
        revision: 1,
        history: reactSchema.parse({ ...blankReact, saves }),
      };
      await reactProfiles.add(migrated);
      await legacy.clear();
      return migrated;
    });
    reactRevision = react?.revision ?? 0;
    persisted = react
      ? { ...history, react: reactSchema.parse(react.history) }
      : history;
    publish({ history: persisted, settled: persisted });
  } catch {
    publish({ temporary: true });
  }
}
// Coalesce edits while an IndexedDB transaction is running. Never overwrite a newer tab.
async function flush() {
  try {
    let written: History;
    do {
      written = snapshot.history;
      const { react, ...javascript } = written;
      const changedReact = react !== persisted.react;
      const changedJS = (
        Object.keys(javascript) as (keyof typeof javascript)[]
      ).some((key) => javascript[key] !== persisted[key]);
      await db.transaction("rw", profiles, async () => {
        if (changedJS) {
          const previous = await profiles.get(id);
          if ((previous?.revision ?? 0) !== revision)
            throw new Error("Guest history changed elsewhere");
          await profiles.put({
            id,
            revision: revision + 1,
            history: javascript,
          });
        }
        if (changedReact) {
          const previous = await reactProfiles.get(reactId);
          if ((previous?.revision ?? 0) !== reactRevision)
            throw new Error("React history changed elsewhere");
          await reactProfiles.put({
            id: reactId,
            revision: reactRevision + 1,
            history: react ?? blankReact,
          });
        }
      });
      if (changedJS) revision++;
      if (changedReact) reactRevision++;
      persisted = written;
    } while (written !== snapshot.history);
  } catch {
    publish({ temporary: true });
  } finally {
    // Progress and backup confirmation must never advertise a pending write.
    publish({ pending: false, settled: snapshot.history });
  }
}
export function changeGuest(update: (h: History) => History) {
  const next = update(snapshot.history);
  if (snapshot.history === next) return true;
  if (!fits(next)) {
    publish({ full: true });
    return false;
  }
  const start = !snapshot.pending && !snapshot.temporary;
  publish({
    history: next,
    full: false,
    pending: !snapshot.temporary,
    ...(snapshot.temporary ? { settled: next } : {}),
  });
  if (start) void flush();
  return true;
}
export function recordAttempt(lesson: string, attempt: Attempt) {
  const item = { ...attempt, lesson, uid: crypto.randomUUID(), at: Date.now() };
  changeGuest((h) => ({ ...h, attempts: [...h.attempts, item] }));
}
export function storeDraft(d: Draft) {
  changeGuest((h) => remember(h, d));
}
export function complete(id: string) {
  changeGuest((h) =>
    h.completed.includes(id) ? h : { ...h, completed: [...h.completed, id] },
  );
}

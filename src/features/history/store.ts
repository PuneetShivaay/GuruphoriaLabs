import Dexie from "dexie";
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

const db = new Dexie("GuruphoriaLabs");
db.version(1).stores({ profiles: "id" });
const profiles = db.table<
  { id: string; revision: number; history: History },
  string
>("profiles");
const id = "guest";
let revision = 0;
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
    if (row) {
      revision = row.revision;
      const history = historySchema.parse(row.history);
      publish({ history, settled: history });
    }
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
      await db.transaction("rw", profiles, async () => {
        const previous = await profiles.get(id);
        if ((previous?.revision ?? 0) !== revision)
          throw new Error("Guest history changed elsewhere");
        await profiles.put({ id, revision: revision + 1, history: written });
      });
      revision++;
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

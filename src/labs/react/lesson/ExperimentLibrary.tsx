import { useEffect, useState } from "react";
import { liveQuery } from "dexie";
import type { Language } from "../../../content";
import { limits } from "../engine/model";
import {
  openExperimentStore,
  loadExperiments,
  removeExperiment,
  saveExperiment,
  type RunSettings,
  type SavedExperiment,
} from "./experiments";

export function ExperimentLibrary({
  language,
  scope,
  settings,
  open,
}: {
  language: Language;
  scope: string;
  settings: RunSettings;
  open: (run: RunSettings) => boolean;
}) {
  const en = language === "en";
  const [rows, setRows] = useState<SavedExperiment[]>([]);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [query, setQuery] = useState("");
  const [unavailable, setUnavailable] = useState(false);
  const [lastSave, setLastSave] = useState<RunSettings>();
  const [status, setStatus] = useState<
    "idle" | "saving" | "saved" | "error" | "deleted"
  >("idle");
  const clicks = settings.calls === null ? settings.clicks : 1;
  useEffect(() => {
    let active = true;
    let subscription: { unsubscribe: () => void } | undefined;
    void openExperimentStore()
      .then(() => {
        if (!active) return;
        subscription = liveQuery(() =>
          loadExperiments(scope, clicks),
        ).subscribe({
          next: setRows,
          error: () => setUnavailable(true),
        });
      })
      .catch(() => {
        if (active) setUnavailable(true);
      });
    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, [scope, clicks]);
  const matches = rows.filter((row) =>
    (row.name + " " + row.note)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  async function save() {
    setStatus("saving");
    try {
      await saveExperiment({
        ...settings,
        scope,
        name: name.trim(),
        note,
        version: 1,
        id: crypto.randomUUID(),
        at: Date.now(),
      });
      setLastSave(settings);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }
  async function remove(id: string) {
    if (
      !window.confirm(
        en
          ? "Delete this saved version from this browser?"
          : "Is browser se ye version hata dein?",
      )
    )
      return;
    try {
      await removeExperiment(id, scope);
      setStatus("deleted");
    } catch {
      setStatus("error");
    }
  }
  const savedCurrent =
    lastSave?.source === settings.source &&
    lastSave.calls === settings.calls &&
    lastSave.clicks === settings.clicks;
  const tooLong = settings.source.length > limits.source;
  return (
    <details className="experiment-library">
      <summary>
        {en ? "Saved experiments" : "Save kiye experiments"} · {rows.length}
      </summary>
      <p>
        {en
          ? "For this example on this browser. Each save creates a separate version."
          : "Is browser mein isi example ke liye. Har save ka alag version banega."}
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <label>
          {en ? "Experiment name" : "Experiment ka naam"}
          <input
            maxLength={64}
            required
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setStatus("idle");
            }}
          />
        </label>
        <label>
          {en ? "Private note" : "Apna note"}
          <input
            maxLength={500}
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              setStatus("idle");
            }}
          />
        </label>
        <button
          type="submit"
          disabled={
            unavailable ||
            !name.trim() ||
            !settings.source.trim() ||
            tooLong ||
            status === "saving"
          }
        >
          {en ? "Save version" : "Version save karo"}
        </button>
      </form>
      <div role="status">
        {tooLong
          ? en
            ? "Shorten code to 20,000 characters."
            : "Code 20,000 characters tak rakho."
          : unavailable || status === "error"
            ? en
              ? "Storage unavailable. Copy your code before leaving."
              : "Storage nahi mila. Jaane se pehle code copy karo."
            : status === "saved" && !savedCurrent
              ? en
                ? "Unsaved changes"
                : "Badlaav save nahi hue"
              : status === "saved"
                ? en
                  ? "Version saved locally"
                  : "Version save hua"
                : status === "saving"
                  ? en
                    ? "Saving…"
                    : "Save ho raha hai…"
                  : status === "deleted"
                    ? en
                      ? "Version deleted"
                      : "Version hat gaya"
                    : null}
      </div>
      {rows.length > 0 && (
        <label>
          {en ? "Search versions" : "Version dhoondo"}
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      )}
      {rows.length > 0 && !matches.length && (
        <p>{en ? "No matching versions" : "Koi version nahi mila"}</p>
      )}
      <ul>
        {matches.map((row) => (
          <li key={row.id}>
            <div>
              <strong>{row.name}</strong> · {new Date(row.at).toLocaleString()}{" "}
              · {row.clicks} {en ? "clicks" : "click"}
              <p>{row.note}</p>
            </div>
            <button
              onClick={() => {
                if (open(row)) {
                  setName(row.name);
                  setNote(row.note);
                  setStatus("idle");
                }
              }}
            >
              {en ? "Load version" : "Version kholo"}
            </button>
            <button onClick={() => void remove(row.id)}>
              {en ? "Delete" : "Hatao"}
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}

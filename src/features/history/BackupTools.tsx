import { defaultPreferences } from "../../preferences";
import { useState } from "react";
import { backupSchema, empty, merge, keyOf, type Backup } from "./model";
import { changeGuest, useGuest } from "./store";

export function BackupTools({
  prefs,
  update,
  resetAll,
}: {
  prefs: Backup["preferences"];
  update: (p: Backup["preferences"], clear?: boolean) => void;
  resetAll: () => void;
}) {
  const { settled: history, temporary, pending } = useGuest();
  const [preview, setPreview] = useState<Backup>();
  const [notice, setNotice] = useState("");
  const en = prefs.language === "en";
  const incoming = preview?.history;
  const conflicts = incoming?.drafts.filter((d) =>
    history.drafts.some(
      (current) => keyOf(d) === keyOf(current) && current.source !== d.source,
    ),
  ).length;
  const problem = en
    ? "Invalid, oversized or unsupported backup. Nothing changed."
    : "Backup invalid hai ya bahut bada hai. Kuch nahi badla.";
  function download() {
    const backup: Backup = {
      product: "GuruphoriaLabs",
      format: history.react ? 2 : 1,
      preferences: prefs,
      history,
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(backup)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download =
      "GuruphoriaLabs-" +
      new Date().toISOString().slice(0, 10) +
      ".guruphoria-backup.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function inspect(file: File) {
    setPreview(undefined);
    setNotice("");
    try {
      if (file.size > 10 * 1024 * 1024) throw new Error();
      const data = backupSchema.parse(JSON.parse(await file.text()));
      setPreview(data);
    } catch {
      setNotice(problem);
    }
  }
  function apply(replace: boolean) {
    if (!preview) return;
    if (
      replace &&
      !confirm(
        en
          ? preview.format === 1
            ? "Replace JavaScript history, saves and preferences? React work will stay."
            : "Replace both labs’ history, saves and preferences?"
          : preview.format === 1
            ? "JavaScript history, saves aur settings replace karein? React ka kaam rahega."
            : "Dono labs ki history, saves aur settings replace karein?",
      )
    )
      return;
    try {
      const next = replace
        ? {
            ...preview.history,
            ...(preview.format === 1 && history.react
              ? { react: history.react }
              : {}),
          }
        : merge(history, preview.history);
      if (!changeGuest(() => next))
        throw new Error("Backup exceeds storage limit");
      if (replace) update(preview.preferences);
      setPreview(undefined);
      setNotice(en ? "Backup applied." : "Backup apply hua.");
    } catch {
      setNotice(problem);
    }
  }
  return (
    <section className="panel backup">
      <h2>{en ? "Backup and data" : "Backup aur data"}</h2>
      <p>
        {en
          ? "Backups include personal code, attempts, bookmarks, saves and preferences. Keep the file private."
          : "Backup mein personal code, attempts, bookmarks, saves aur settings hain. File private rakho."}
      </p>
      <div className="save-form">
        <button disabled={pending} onClick={download}>
          {en ? "Export backup" : "Backup download karo"}
        </button>
        <label>
          {en ? "Import backup" : "Backup kholo"}
          <input
            type="file"
            accept=".json,application/json"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void inspect(file);
            }}
          />
        </label>
      </div>
      {pending ? (
        <p role="status">{en ? "Saving changes…" : "Save ho raha hai…"}</p>
      ) : (
        notice && (
          <p role="status">
            {temporary ? (en ? "Session only. " : "Sirf session mein. ") : ""}
            {notice}
          </p>
        )
      )}
      {preview && incoming && (
        <div className="preview-backup">
          <h3>
            {en ? "Backup preview" : "Backup ki jhalak"} · v{preview.format}
          </h3>
          <p>
            {incoming.completed.length} {en ? "completed" : "poore"} ·{" "}
            {incoming.drafts.length} drafts · {incoming.attempts.length}{" "}
            attempts · {incoming.marks.length} bookmarks ·{" "}
            {incoming.saves.length} saves · {preview.preferences.language} ·{" "}
            {preview.preferences.theme}
          </p>
          <p>
            {incoming.react && (
              <>
                React · {incoming.react.completed.length}/10 ·{" "}
                {incoming.react.saves.length} saves ·{" "}
                {incoming.react.drafts.length} drafts ·{" "}
                {incoming.react.marks.length} bookmarks
                <br />
              </>
            )}
            {conflicts}{" "}
            {en
              ? "draft conflicts. Merge keeps local drafts, preferences and matching IDs. New saves and attempts are added. Replace removes current data."
              : "draft conflicts. Merge mein local drafts, settings aur matching IDs rahenge. Naye saves aur attempts judenge. Replace se local data hatega."}
          </p>
          <div className="save-form">
            <button disabled={pending} onClick={() => apply(false)}>
              {en ? "Merge" : "Merge karo"}
            </button>
            <button disabled={pending} onClick={() => apply(true)}>
              {en ? "Replace" : "Replace karo"}
            </button>
            <button onClick={() => setPreview(undefined)}>Cancel</button>
          </div>
        </div>
      )}
      <div className="save-form destructive">
        <button disabled={pending} onClick={resetAll}>
          {en ? "Reset all progress" : "Progress reset karo"}
        </button>
        <button
          disabled={temporary || pending}
          onClick={() => {
            if (
              confirm(
                en
                  ? "Clear all GuruphoriaLabs history, drafts, bookmarks, saves and settings in this browser?"
                  : "Saara GuruphoriaLabs data aur settings hata dein?",
              )
            ) {
              changeGuest(() => empty());
              update(defaultPreferences, true);
              setPreview(undefined);
              setNotice(en ? "History cleared." : "History saaf hui.");
            }
          }}
        >
          {en ? "Clear all data" : "Saara data hatao"}
        </button>
      </div>
    </section>
  );
}

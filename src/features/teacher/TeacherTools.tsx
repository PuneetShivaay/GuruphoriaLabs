import { useState } from "react";
import { Download, Link2, Presentation as Screen, LogOut } from "lucide-react";
import type { Language } from "../../content";
import type { Presentation } from "./usePresentation";
import "./teacher.css";

export function TeacherTools({
  controls: c,
  language,
  changeLanguage,
  scale,
  setScale,
  exit,
  source,
  filename,
  path,
  example,
}: {
  controls: Presentation;
  language: Language;
  changeLanguage: (value: Language) => void;
  scale: number;
  setScale: (value: number) => void;
  exit: () => void;
  source: string;
  filename: string;
  path: string;
  example: string;
}) {
  const en = language === "en";
  const [message, setMessage] = useState("");
  const link = new URL(path, window.location.origin);
  link.searchParams.set("teach", example);
  link.searchParams.set("lang", language);
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link.href);
      setMessage(
        en
          ? "Original example link copied. Edits stay private."
          : "Original example ka link copy hua. Edits private hain.",
      );
    } catch {
      window.prompt(
        en ? "Copy original example link" : "Original ka link copy karo",
        link.href,
      );
    }
  }
  function save() {
    const url = URL.createObjectURL(
      new Blob([source], { type: "text/plain;charset=utf-8" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename + ".txt";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <section className="teacher-tools" aria-label="Teacher Mode">
      <div className="teacher-row">
        <strong>
          <Screen size={19} />
          Teacher Mode
        </strong>
        <button aria-pressed={c.guide} onClick={c.toggleGuide}>
          {en
            ? c.guide
              ? "Hide explanation"
              : "Show explanation"
            : c.guide
              ? "Explanation chhupao"
              : "Explanation dikhao"}
        </button>
        <button aria-pressed={c.all} onClick={c.toggleOutput}>
          {en
            ? c.all
              ? "Hide output"
              : "Show output"
            : c.all
              ? "Output chhupao"
              : "Output dikhao"}
        </button>
        <button disabled={!c.canReveal} onClick={c.reveal}>
          {en ? "Reveal next line" : "Agli line dikhao"}
        </button>
        <button onClick={c.cover}>
          {en ? "Hide answers" : "Jawab chhupao"}
        </button>
        <button className="leave" onClick={exit}>
          <LogOut size={16} />
          {en ? "Exit Teacher Mode" : "Teacher Mode se niklo"}
        </button>
      </div>
      <div className="teacher-row">
        <select
          aria-label={en ? "Class language" : "Class ki bhasha"}
          value={language}
          onChange={(e) => changeLanguage(e.target.value as Language)}
        >
          <option value="en">English</option>
          <option value="hi-Latn">Hinglish</option>
        </select>
        <select
          aria-label={en ? "Text size" : "Text ka size"}
          value={scale}
          onChange={(e) => setScale(Number(e.target.value))}
        >
          {[100, 125, 150].map((s) => (
            <option key={s} value={s}>
              Aa · {s}%
            </option>
          ))}
        </select>
        <button onClick={save} disabled={!source.trim()}>
          <Download size={15} />
          {en ? "Save code" : "Code save karo"}
        </button>
        <button onClick={copyLink}>
          <Link2 size={15} />
          {en ? "Copy original link" : "Original link copy karo"}
        </button>
        <details>
          <summary>{en ? "Shortcuts" : "Shortcut keys"}</summary>
          <p>
            {en
              ? "Space plays or pauses. ← / → step. R restarts. O reveals one line. G toggles the explanation. Click the heading first to leave the editor."
              : "Heading par click karo. Space se chalao ya roko. ← / → se step badlo. R se restart, O se ek line aur G se explanation dikhao."}
          </p>
        </details>
        {message && <small role="status">{message}</small>}
      </div>
    </section>
  );
}

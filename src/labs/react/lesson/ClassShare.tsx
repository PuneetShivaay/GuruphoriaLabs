import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import type { Language } from "../../../content";
import { materialSchema, parseMaterial, type Material } from "./classMaterials";

export function ClassShare({
  material,
  path,
  original,
  language,
  load,
}: {
  material: Material;
  path: string;
  original: string;
  language: Language;
  load: (item: Material) => void;
}) {
  const en = language === "en";
  const [sharedSource, setSharedSource] = useState<string>();
  const include = sharedSource === material.source;
  const [message, setMessage] = useState("");
  const valid = materialSchema.safeParse(material).success;
  const link = new URL(path, location.origin);
  link.searchParams.set("teach", material.example);
  link.searchParams.set("lang", language);
  const changed = material.source !== original;
  const data = JSON.stringify(material);
  if (include && changed && valid)
    link.hash = "demo=" + encodeURIComponent(data);
  const available = (!include || valid) && link.href.length <= 8000;
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(link.hostname);
  async function copy() {
    try {
      await navigator.clipboard.writeText(link.href);
      setMessage(en ? "Link copied" : "Link copy hua");
    } catch {
      window.prompt(
        en ? "Copy classroom link" : "Class link copy karo",
        link.href,
      );
    }
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([data], { type: "application/json" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download =
      "react-" + material.lesson + "-" + material.example + ".guruphoria.json";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function read(file: File) {
    try {
      if (file.size > 130000) throw Error();
      const parsed = parseMaterial(await file.text());
      if (!parsed) throw Error();
      load(parsed);
    } catch {
      setMessage(
        en
          ? "Invalid classroom file. Your current code is unchanged."
          : "File sahi nahi hai. Code nahi badla.",
      );
    }
  }
  return (
    <details className="class-share">
      <summary>{en ? "Share & files" : "Link aur file"}</summary>
      <div className="teacher-row">
        {available && link.href.length <= 1800 ? (
          <QRCodeSVG
            value={link.href}
            marginSize={4}
            size={192}
            title="Classroom QR"
          />
        ) : (
          <p>
            {en
              ? "Use a file for longer examples."
              : "Lambe code ke liye file lo."}
          </p>
        )}
        <div>
          <p>
            {en
              ? "Opens an independent classroom. No live sync."
              : "Alag classroom khulega. Live sync nahi hai."}
          </p>
          {local && (
            <p>
              {en
                ? "Local preview. Other devices need a reachable preview address."
                : "Local preview hai. Doosre device ke liye accessible address chahiye."}
            </p>
          )}
          {changed && (
            <label>
              <input
                type="checkbox"
                checked={include}
                onChange={(event) =>
                  setSharedSource(
                    event.target.checked ? material.source : undefined,
                  )
                }
              />
              {en
                ? "Include edited code in link and QR"
                : "Link aur QR mein edited code daalo"}
            </label>
          )}
          {available && (
            <input
              aria-label="Classroom link"
              readOnly
              value={link.href}
              onFocus={(event) => event.target.select()}
            />
          )}
        </div>
        <button disabled={!available} onClick={copy}>
          {en ? "Copy class link" : "Class link copy karo"}
        </button>
        <button disabled={!valid} onClick={download}>
          {en ? "Save teacher file" : "Teacher file save karo"}
        </button>
        <label>
          {en ? "Open teacher file" : "Teacher file kholo"}
          <input
            type="file"
            accept=".json"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void read(file);
            }}
          />
        </label>
      </div>
      <small role="status">{message}</small>
    </details>
  );
}

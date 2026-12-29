import { useState } from "react";
import type { Language } from "./content";
type Preferences = { language: Language; theme: "light" | "dark" };
const key = "guruphorialabs.preferences.v1";
export function readPreferences(): Preferences {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    /* private browsing or damaged preference */
  }
  return {
    language: saved?.language === "hi-Latn" ? "hi-Latn" : "en",
    theme:
      saved?.theme === "dark" || saved?.theme === "light"
        ? saved.theme
        : typeof window !== "undefined" &&
            window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light",
  };
}
export function usePreferences() {
  const [prefs, setPrefs] = useState(readPreferences);
  const [temporary, setTemporary] = useState(false);
  function update(change: Partial<Preferences>, clear = false) {
    const next = { ...prefs, ...change };
    setPrefs(next);
    try {
      if (clear) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(next));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }
  return { prefs, temporary, update };
}

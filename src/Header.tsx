import { useRef, useState } from "react";
import { Link, NavLink } from "react-router";
import {
  ArrowUpRight,
  ChevronDown,
  Globe2,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";
import type { Copy } from "./content";
import type { usePreferences } from "./preferences";
export const parent = "https://guruphoria.netlify.app/";
export function Header({
  t,
  prefs,
  update,
}: { t: Copy } & Pick<ReturnType<typeof usePreferences>, "prefs" | "update">) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const dark = prefs.theme === "dark";
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div className="wrap bar">
        <Link className="brand" to="/" onClick={() => setOpen(false)}>
          <img src="/logo.png" width="40" height="40" alt="" />
          <span>
            Guruphoria<span>Labs</span>
          </span>
        </Link>
        <div className="tools">
          <label className="language">
            <Globe2 size={17} />
            <select
              aria-label={t.language}
              value={prefs.language}
              onChange={(e) =>
                update({ language: e.target.value === "en" ? "en" : "hi-Latn" })
              }
            >
              <option value="en">English</option>
              <option value="hi-Latn">Hinglish</option>
            </select>
            <ChevronDown size={14} />
          </label>
          <button
            aria-label={dark ? t.light : t.dark}
            title={dark ? t.light : t.dark}
            onClick={() => update({ theme: dark ? "light" : "dark" })}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button
            className="menu"
            ref={trigger}
            aria-label={t.menu}
            aria-expanded={open}
            aria-controls="links"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav
          id="links"
          aria-label={t.nav}
          data-open={open}
          onClick={() => setOpen(false)}
        >
          <NavLink to="/labs">{t.labs}</NavLink>
          <NavLink to="/progress">{t.progress}</NavLink>
          <a href={parent} target="_blank" rel="noopener noreferrer">
            Guruphoria <ArrowUpRight size={16} />
          </a>
        </nav>
      </div>
    </header>
  );
}

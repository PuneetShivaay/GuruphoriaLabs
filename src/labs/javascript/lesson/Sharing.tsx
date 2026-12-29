import { useState } from "react";
import { Link } from "react-router";
import { published } from "../../../features/catalogue/catalogue";
import { fragment } from "./shareLink";
import "./sharing.css";

export function Sharing({
  en,
  id,
  example,
  edited,
  valid,
}: {
  en: boolean;
  id: string;
  example: string;
  edited: string | undefined;
  valid: boolean;
}) {
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const index = published.findIndex((item) => item.content.id === id);
  const previous = published[index - 1],
    next = published[index + 1];
  async function copy(hash: string) {
    const url =
      new URL(published[index]!.url, window.location.origin).href + hash;
    setLink(url);
    setCopied(false);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      /* The selectable link remains available. */
    }
  }
  return (
    <div className="lesson-path">
      <div className="path-links">
        {previous && (
          <Link to={previous.url}>
            ← {en ? "Previous lesson" : "Pichhla lesson"}
          </Link>
        )}
        <span>
          {index + 1} / {published.length}
        </span>
        {next ? (
          <Link to={next.url}>{en ? "Next lesson" : "Agla lesson"} →</Link>
        ) : (
          <Link to="/progress">
            {en ? "Review progress" : "Progress dekho"} →
          </Link>
        )}
        <a
          href="https://www.youtube.com/playlist?list=PLdQ4nlY2CkwXzTQIgraKSwNSa1i_xm0eO"
          target="_blank"
          rel="noreferrer"
        >
          JavaScript Course · YouTube ↗
        </a>
      </div>
      <details
        onToggle={(e) => {
          if (!e.currentTarget.open) setLink("");
        }}
      >
        <summary>{en ? "Share" : "Link bhejo"}</summary>
        <div className="learner-tools">
          <button onClick={() => void copy("")}>
            {en ? "Copy lesson link" : "Lesson link copy karo"}
          </button>
          <button onClick={() => void copy(fragment(example))}>
            {en ? "Copy original example" : "Original example copy karo"}
          </button>
          {edited !== undefined && (
            <>
              <p>
                {en
                  ? "Anyone with the link can read your code. Remove secrets and personal data."
                  : "Link se koi bhi code padh sakta hai. Private details hatao."}{" "}
                {!valid &&
                  (en
                    ? "Run valid code before sharing."
                    : "Pehle sahi code run karo.")}
              </p>
              <button
                disabled={!valid}
                onClick={() => void copy(fragment(example, edited))}
              >
                {en ? "Copy edited link" : "Badla hua link copy karo"}
              </button>
            </>
          )}
          {link && (
            <label>
              {copied
                ? en
                  ? "Copied"
                  : "Copy hua"
                : en
                  ? "Copy manually"
                  : "Khud copy karo"}{" "}
              <input readOnly value={link} onFocus={(e) => e.target.select()} />
            </label>
          )}
        </div>
      </details>
    </div>
  );
}

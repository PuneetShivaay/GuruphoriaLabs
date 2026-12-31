import { Link, useMatch } from "react-router";
import { ArrowUpRight, Mail, MapPin, Newspaper } from "lucide-react";
import { copy, lab, type Language } from "./content";
import { parent } from "./Header";
import "./footer.css";

const external = { target: "_blank", rel: "noopener noreferrer" };
const programs = [
  ["Web Development", "programs/web-development"],
  ["Data & Python", "programs/data-and-python"],
  ["Communication & Personality", "programs/communication-and-personality"],
  ["AI & Emerging Tech", "programs/ai-and-emerging-tech"],
] as const;
const about = [
  ["Mentors", "mentors"],
  ["Our Story", "story"],
  ["Moments", "moments"],
  ["Watch", "watch"],
  ["Blog", "blog"],
  ["Contact", "contact"],
] as const;

const socials = [
  [
    "YouTube",
    "https://www.youtube.com/@guruphoria",
    <>
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <path d="m10 9 5 3-5 3z" />
    </>,
  ],
  [
    "Instagram",
    "https://www.instagram.com/guruphoria",
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r=".5" />
    </>,
  ],
  [
    "GitHub",
    "https://github.com/PuneetShivaay",
    <path d="M9 22v-3c-4 1-4-2-6-3m12 6v-4c0-1-.3-1.6-.9-2 4-.5 6.9-2 6.9-7a6 6 0 0 0-1.7-4.2A5 5 0 0 0 19 1s-1.6-.2-4 1.5a13 13 0 0 0-6 0C6.6.8 5 1 5 1a5 5 0 0 0-.3 3.8A6 6 0 0 0 3 9c0 5 2.9 6.5 6.9 7-.6.4-.9 1-.9 2v1" />,
  ],
  [
    "LinkedIn",
    "https://in.linkedin.com/company/guruphoria",
    <>
      <circle cx="5" cy="5" r="2" />
      <path d="M3 9h4v12H3zM11 9h4v1.6c2.5-3.2 7-1.9 7 3.4v7h-4v-7a1.5 1.5 0 0 0-3 0v7h-4z" />
    </>,
  ],
  ["Medium", "https://puneetshivaay.medium.com/", null],
] as const;

export function Footer({ language }: { language: Language }) {
  const compact = useMatch("/labs/:lab/:topic/:lesson");
  const t = copy[language];
  const en = language === "en";
  return (
    <footer>
      {!compact && (
        <div className="wrap footer-directory">
          <div className="footer-intro">
            <Link to="/" className="footer-logo">
              <img src="/logo.png" alt="" width="36" height="36" />
              <span>
                Guruphoria<span>Labs</span>
              </span>
            </Link>
            <p>
              {en
                ? "Build Your Essence. Predict the output, follow the code step by step and try your own experiments."
                : "Build Your Essence. Output ka andaaza lagao, code ko step by step samjho aur khud experiment karo."}
            </p>
            <address>
              <span>
                <MapPin size={15} /> Lucknow, Uttar Pradesh, India
              </span>
              <a href="mailto:guruphoria@gmail.com">
                <Mail size={15} /> guruphoria@gmail.com
              </a>
            </address>
            <div className="footer-socials">
              {socials.map(([name, url, icon]) => (
                <a
                  key={name}
                  {...external}
                  href={url}
                  aria-label={name}
                  title={name}
                >
                  {icon ? (
                    <svg
                      aria-hidden="true"
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    >
                      {icon}
                    </svg>
                  ) : (
                    <Newspaper size={17} />
                  )}
                </a>
              ))}
            </div>
          </div>
          <div className="footer-links">
            <h2>{t.labs}</h2>
            <Link to={lab}>JavaScript Lab</Link>
            <Link to="/labs/react">React Lab</Link>
            <Link to="/labs">{en ? "All Labs" : "Saare Labs"}</Link>
            <Link to="/progress">{t.progress}</Link>
          </div>
          {(
            [
              ["Guruphoria", about],
              ["Programs", programs],
            ] as const
          ).map(([heading, links]) => (
            <div className="footer-links" key={heading}>
              <h2>{heading}</h2>
              {links.map(([name, path]) => (
                <a key={path} {...external} href={parent + path}>
                  {name}
                  <ArrowUpRight size={13} />
                </a>
              ))}
            </div>
          ))}
        </div>
      )}
      <div className="wrap footer-strip">
        <span>© {new Date().getFullYear()} Guruphoria</span>
        <span>
          {t.developedBy}{" "}
          <a href={parent} {...external}>
            Guruphoria <ArrowUpRight size={14} />
          </a>
        </span>
        <span>{t.free}</span>
      </div>
    </footer>
  );
}

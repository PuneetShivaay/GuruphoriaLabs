import { outline } from "./labs/react/catalogue";
import { ReactOverview } from "./features/catalogue/ReactDiscovery";
import { javascriptLab } from "./labs/registry";
import { lazy, Suspense, useLayoutEffect, useRef } from "react";
import {
  Navigate,
  Link,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router";
import { BookOpen } from "lucide-react";
import { copy, lab, topics, type Copy, type Language } from "./content";
import { usePreferences } from "./preferences";

import { Header } from "./Header";
import { Footer } from "./Footer";
import { Predictions } from "./features/prediction/Prediction";
import { useGuest, recordAttempt, changeGuest } from "./features/history/store";
const Progress = lazy(() => import("./features/history/ProgressPage"));
import { Catalogue, Overview } from "./features/catalogue/Discovery";
import { journey, published } from "./features/catalogue/catalogue";
const Lesson = lazy(() => import("./labs/javascript/lesson/Lesson"));
const EffectsPreview = import.meta.env.DEV
  ? lazy(() => import("./labs/react/lesson/EffectsPreview"))
  : null;
const ReactCourse = lazy(() => import("./labs/react/lesson/ReactCourse"));
type PageProps = {
  t: Copy;
  language: Language;
  completed: string[];
};

function Missing({ t }: { t: Copy }) {
  return (
    <div>
      <h1>{t.missing}</h1>
      <Link className="primary" to="/">
        {t.back}
      </Link>
    </div>
  );
}

function Topic({ t, language, completed }: PageProps) {
  const { topic, lesson } = useParams();
  const index = topics.findIndex((item) => item.slug === topic);
  const current = topics[index];
  const { hash } = useLocation();
  const group = published.filter((p) => p.slug === topic);
  const available = group.find((p) => p.lesson === lesson);
  if (!current || (lesson && !available)) return <Missing t={t} />;
  if (available && lesson)
    return (
      <Suspense fallback={<h1>{available.title[language]}</h1>}>
        <Lesson
          key={available.content.id + (hash.startsWith("#share") ? hash : "")}
          content={available.content}
          topic={available}
          title={available.title[language]}
          language={language}
          completed={completed.includes(available.content.id)}
        />
      </Suspense>
    );
  const next = topics[index + 1],
    previous = topics[index - 1];
  return (
    <>
      <div>
        <Link className="crumb" to={lab}>
          {javascriptLab.name}
        </Link>
        <h1>{current.name}</h1>
        <p className="lead">{current.question[language]}</p>
        <div className="siblings">
          {previous && (
            <Link to={lab + "/" + previous.slug}>← {t.previous}</Link>
          )}
          {next && <Link to={lab + "/" + next.slug}>{t.next} →</Link>}
        </div>
      </div>
      <section className="panel syllabus">
        <div className="panelHead">
          <span className="tile">
            <BookOpen size={20} />
          </span>
          <h2>{language === "en" ? "Choose a lesson" : "Lesson chunein"}</h2>
        </div>
        <ol>
          {group.map((p, i) => (
            <li key={p.key}>
              <Link to={p.url}>
                <span className="number">0{i + 1}</span>
                {p.title[language]}
                <small>
                  {completed.includes(p.content.id) ? "✓ · " : ""}
                  {p.content.minutes} min
                </small>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

export function App() {
  const { history, settled, temporary: memory, full } = useGuest();
  const { completed, tour } = history;
  const latest =
    history.drafts.find((d) => !completed.includes(d.lesson)) ??
    history.drafts[0];
  const last = latest ? { id: latest.lesson, step: latest.step } : undefined;
  const setTour = (open: boolean) => changeGuest((h) => ({ ...h, tour: open }));
  const { prefs, update, temporary } = usePreferences();
  const { language, theme } = prefs;
  const t = copy[language];
  const discovery = { language, progress: journey(completed, last), completed };
  const location = useLocation();
  const main = useRef<HTMLElement>(null);
  const prior = useRef(location.key);
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dataset.theme = theme;
    document.title =
      location.pathname === "/"
        ? "GuruphoriaLabs"
        : main.current?.querySelector("h1")?.textContent + " · GuruphoriaLabs";
    if (prior.current !== location.key) {
      prior.current = location.key;
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    }
  }, [language, theme, location]);
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        {t.skip}
      </a>
      <Header key={location.key} t={t} prefs={prefs} update={update} />
      {temporary && <p role="status">{t.storage}</p>}
      {full && (
        <p className="guest-warning" role="alert">
          {language === "en"
            ? "History limit reached. The last change was not saved. Shorten the code or export and free space in My Progress."
            : "History bhar gayi. Badlaav save nahi hua. Code chhota karo ya backup lekar jagah banao."}
        </p>
      )}
      {memory && (
        <p className="guest-warning" role="alert">
          {language === "en"
            ? "History is in memory only. Storage is unavailable or another tab changed it. Export your work before reloading."
            : "History sirf memory mein hai. Storage unavailable hai ya doosre tab mein changes hue. Reload se pehle backup lo."}
        </p>
      )}
      <Predictions
        learner={{
          attempts:
            location.pathname === "/progress"
              ? settled.attempts
              : history.attempts,
          record: recordAttempt,
        }}
      >
        <main tabIndex={-1} id="main" ref={main}>
          <div className="wrap layout">
            <Routes>
              {EffectsPreview && (
                <Route
                  path="/preview/react/effects"
                  element={
                    <Suspense fallback={<h1>React Lab</h1>}>
                      <EffectsPreview language={language} />
                    </Suspense>
                  }
                />
              )}
              <Route
                path="/labs/react"
                element={<ReactOverview language={language} />}
              />
              <Route
                path="/labs/react/:module/:lesson"
                element={
                  outline.some((l) => l.url === location.pathname) ? (
                    <Suspense fallback={<h1>React Lab</h1>}>
                      <ReactCourse language={language} />
                    </Suspense>
                  ) : (
                    <Missing t={t} />
                  )
                }
              />
              <Route
                path="/preview/react/:module/:lesson"
                element={
                  <Navigate
                    replace
                    to={
                      location.pathname.replace("/preview/", "/labs/") +
                      location.search +
                      location.hash
                    }
                  />
                }
              />
              <Route path="/" element={<Catalogue {...discovery} home />} />
              <Route path="/labs" element={<Catalogue {...discovery} />} />
              <Route
                path={lab}
                element={
                  <Overview {...discovery} tour={tour} setTour={setTour} />
                }
              />
              <Route
                path={lab + "/:topic/:lesson?"}
                element={
                  <Topic t={t} language={language} completed={completed} />
                }
              />
              <Route
                path="/progress"
                element={
                  <Suspense fallback={<h1>{t.progress}</h1>}>
                    <Progress prefs={prefs} update={update} />
                  </Suspense>
                }
              />
              <Route path="*" element={<Missing t={t} />} />
            </Routes>
          </div>
        </main>
      </Predictions>
      <Footer language={language} />
    </>
  );
}

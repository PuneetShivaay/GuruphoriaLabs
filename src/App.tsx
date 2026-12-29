import { lazy, Suspense, useLayoutEffect, useRef } from "react";
import { Link, Route, Routes, useLocation, useParams } from "react-router";
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import {
  copy,
  lab,
  lessonPath,
  topics,
  type Copy,
  type Language,
} from "./content";
import { usePreferences } from "./preferences";

import { Header, parent } from "./Header";
import { Predictions } from "./features/prediction/Prediction";
import { useGuest, recordAttempt, changeGuest } from "./features/history/store";
import { Progress } from "./features/history/Progress";
import { Catalogue, Overview } from "./features/catalogue/Discovery";
import { journey } from "./features/catalogue/catalogue";
import { lessons } from "./labs/javascript/lesson/lessons";
const Lesson = lazy(() => import("./labs/javascript/lesson/Lesson"));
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
  if (!current || (lesson && current.lesson !== lesson))
    return <Missing t={t} />;
  const available = lessons[current.slug];
  if (available && lesson)
    return (
      <Suspense fallback={<h1>{current.title[language]}</h1>}>
        <Lesson
          key={available.id}
          content={available}
          topic={current}
          title={current.title[language]}
          language={language}
          completed={completed.includes(available.id)}
        />
      </Suspense>
    );
  const next = topics[index + 1],
    previous = topics[index - 1];
  return (
    <>
      <div>
        <Link className="crumb" to={lab}>
          JavaScript Lab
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
      <section className="panel detail">
        <BookOpen />
        <p className="label">{available ? t.guided : t.lesson}</p>
        <h2>{current.title[language]}</h2>
        {lesson ? (
          <>
            <p>{t.soon}</p>
            <Link className="primary" to={lab}>
              {t.path}
            </Link>
          </>
        ) : (
          <Link className="primary" to={lessonPath(current)}>
            {available ? t.start : t.lesson}
            <ArrowRight size={18} />
          </Link>
        )}
      </section>
    </>
  );
}

export function App() {
  const { history, settled, temporary: memory, full } = useGuest();
  const { completed, tour } = history;
  const latest = history.drafts[0];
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
      <a className="skip" href="#main">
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
                element={<Progress prefs={prefs} update={update} />}
              />
              <Route path="*" element={<Missing t={t} />} />
            </Routes>
          </div>
        </main>
      </Predictions>
      <footer>
        <div className="wrap">
          <span>{t.free}</span>
          <a href={parent}>
            Guruphoria <ArrowUpRight size={15} />
          </a>
        </div>
      </footer>
    </>
  );
}

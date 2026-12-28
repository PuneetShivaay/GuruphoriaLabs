import {
  lazy,
  Suspense,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Link, Route, Routes, useLocation, useParams } from "react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChartNoAxesColumn,
} from "lucide-react";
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
import { Predictions, Score } from "./features/prediction/Prediction";
import { Catalogue, Overview } from "./features/catalogue/Discovery";
import { journey, type Visit } from "./features/catalogue/catalogue";
import { lessons } from "./labs/javascript/lesson/lessons";
const Lesson = lazy(() => import("./labs/javascript/lesson/Lesson"));
type PageProps = {
  last: Visit | undefined;
  onVisit: (visit: Visit) => void;
  t: Copy;
  language: Language;
  completed: string[];
  onComplete: (id: string) => void;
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

function Topic({
  t,
  language,
  completed,
  onComplete,
  last,
  onVisit,
}: PageProps) {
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
          onVisit={onVisit}
          initialStep={
            last?.id === available.id && !completed.includes(available.id)
              ? last.step
              : 0
          }
          content={available}
          topic={current}
          title={current.title[language]}
          language={language}
          completed={completed.includes(available.id)}
          onComplete={onComplete}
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
  const [completed, setCompleted] = useState<string[]>([]);
  const onComplete = useCallback(
    (id: string) =>
      setCompleted((ids) => (ids.includes(id) ? ids : [...ids, id])),
    [],
  );
  const { prefs, update, temporary } = usePreferences();
  const { language, theme } = prefs;
  const t = copy[language];
  const [last, setLast] = useState<Visit>();
  const [tour, setTour] = useState(true);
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
      <Predictions>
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
                  <Topic
                    t={t}
                    language={language}
                    completed={completed}
                    last={last}
                    onVisit={setLast}
                    onComplete={onComplete}
                  />
                }
              />
              <Route
                path="/progress"
                element={
                  <>
                    <div>
                      <h1>{t.progress}</h1>
                      <p className="lead">{t.local}</p>
                    </div>
                    <section className="panel detail">
                      <ChartNoAxesColumn />
                      <Score language={language} />
                      {completed.length ? (
                        topics
                          .filter((topic) =>
                            completed.includes(lessons[topic.slug]?.id ?? ""),
                          )
                          .map((topic) => (
                            <h2 key={topic.slug}>
                              {topic.title[language]}{" "}
                              {language === "en" ? "completed" : "poora hua"}
                            </h2>
                          ))
                      ) : (
                        <h2>{t.empty}</h2>
                      )}
                      <Link className="primary" to="/labs">
                        {t.labs}
                        <ArrowRight size={18} />
                      </Link>
                    </section>
                  </>
                }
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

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
  ChevronRight,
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
import { lessons } from "./labs/javascript/lesson/lessons";
const Lesson = lazy(() => import("./labs/javascript/lesson/Lesson"));
type PageProps = {
  t: Copy;
  language: Language;
  completed: string[];
  onComplete: (id: string) => void;
};

function Path({ t }: { t: Copy }) {
  return (
    <section className="panel" aria-label={t.path}>
      <div className="panelHead">
        <span className="js" aria-hidden="true">
          JS
        </span>
        <div>
          <p className="label">{t.path}</p>
          <h2>
            <Link to={lab}>JavaScript Lab</Link>
          </h2>
        </div>
      </div>
      <ol>
        {topics.map(({ icon: Icon, name, slug }, index) => (
          <li key={slug}>
            <Link to={lab + "/" + slug}>
              <span className="number">0{index + 1}</span>
              <span className="tile">
                <Icon size={21} />
              </span>
              {name}
              <ChevronRight size={18} />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Home({ t }: { t: Copy }) {
  return (
    <>
      <div className="intro">
        <p className="badge">
          <span />
          {t.badge}
        </p>
        <h1>
          {t.intro.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h1>
        <p className="lead">{t.description}</p>
        <Link className="primary" to={lab}>
          {t.preview}
          <ArrowRight size={18} />
        </Link>
      </div>
      <Path t={t} />
    </>
  );
}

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

function Topic({ t, language, completed, onComplete }: PageProps) {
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
      <main tabIndex={-1} id="main" ref={main}>
        <div className="wrap layout">
          <Routes>
            <Route path="/" element={<Home t={t} />} />
            <Route
              path="/labs"
              element={
                <>
                  <div>
                    <h1>{t.labs}</h1>
                    <p className="lead">{t.catalogue}</p>
                  </div>
                  <Link className="panel catalogue" to={lab}>
                    <span className="js">JS</span>
                    <div>
                      <h2>JavaScript Lab</h2>
                      <p>
                        {topics.length} {t.topics}
                      </p>
                    </div>
                    <ArrowRight />
                  </Link>
                </>
              }
            />
            <Route
              path={lab}
              element={
                <>
                  <div>
                    <p className="label">{t.path}</p>
                    <h1>JavaScript Lab</h1>
                    <p className="lead">{t.overview}</p>
                  </div>
                  <Path t={t} />
                </>
              }
            />
            <Route
              path={lab + "/:topic/:lesson?"}
              element={
                <Topic
                  t={t}
                  language={language}
                  completed={completed}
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

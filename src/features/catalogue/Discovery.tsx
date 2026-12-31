import { ReactCard, LessonSearch } from "./ReactDiscovery";
import { useReactHistory, useGuest } from "../history/store";
import { outline, reactJourney } from "../../labs/react/catalogue";
import { javascriptLab, upcomingLabs } from "../../labs/registry";
import { Link } from "react-router";
import { ArrowRight, ChevronRight, CheckCircle2 } from "lucide-react";
import { copy, lab, topics, type Language } from "../../content";
import { published, minutes, words, type journey } from "./catalogue";
import { Recent } from "../history/Progress";
import { Demo } from "./Demo";
import "./catalogue.css";
type Props = { language: Language; progress: ReturnType<typeof journey> };
export function Catalogue({
  language,
  progress,
  home = false,
}: Props & { home?: boolean }) {
  const t = words[language],
    c = copy[language];
  const { started, done, next, count, step } = progress;
  const react = useReactHistory();
  const course = reactJourney(react);
  const jsDraft = useGuest().history.drafts.find(
    (d) => d.lesson === next.content.id,
  );
  const showReact =
    course.started &&
    (!started ||
      (!course.done && (done || (course.draft?.at ?? 0) > (jsDraft?.at ?? 0))));
  const Title = home ? "h2" : "h1";
  return (
    <div className="discovery">
      {home && <Demo language={language} />}
      {home && showReact && (
        <section className="resume panel">
          <div>
            <p className="label">
              {course.done ? t.review : t.resume} · React ·{" "}
              {react.completed.length}/{outline.length}
            </p>
            <h2>
              {course.next.title}
              {course.draft && " · " + t.step + " " + (course.draft.index + 1)}
            </h2>
            <small>{c.local}</small>
          </div>
          <Link className="primary" to={course.url}>
            {course.done ? t.revisit : t.active}
            <ArrowRight size={16} />
          </Link>
        </section>
      )}
      {home && started && !showReact && (
        <section className="resume panel">
          <div>
            <p className="label">
              {done ? t.review : t.resume} · {count}/{published.length}
            </p>
            <h2>
              {done ? javascriptLab.name : next.title[language]}
              {step > 0 && " · " + t.step + " " + (step + 1)}
            </h2>
            <small>{c.local}</small>
          </div>
          <Link className="primary" to={done ? lab : next.url}>
            {done ? t.revisit : t.active}
            <ArrowRight size={16} />
          </Link>
        </section>
      )}
      {home && <Recent language={language} />}
      <section>
        <Title>{c.labs}</Title>
        <LessonSearch language={language} />
        <div className="lab-grid">
          <article className="panel">
            <div className="card-top">
              <span className="js">JS</span>
              <span className="availability live">{t.live}</span>
            </div>
            <h3>
              <Link to={lab}>{javascriptLab.name}</Link>
            </h3>
            <small>
              {t.beginner} · {published.length} {t.lessons} · {minutes} min
            </small>
            <p>{t.js}</p>
            <div className="tags">
              {topics.map((item) => (
                <span key={item.slug}>{item.name}</span>
              ))}
            </div>
            <small>
              {count}/{published.length} {t.finished}
            </small>
            <progress
              aria-label={t.progress}
              value={count}
              max={published.length}
            />
            <div className="card-actions">
              <Link to={started && !done ? next.url : lab}>
                {done ? t.revisit : started ? t.continue : t.start}
                <ArrowRight size={16} />
              </Link>
              {started && <Link to={lab}>{t.path}</Link>}
            </div>
          </article>
          <ReactCard language={language} />
          {upcomingLabs.map(
            ({
              id,
              name,
              level,
              description,
              concepts,
              icon: LabIcon,
              iconSize,
            }) => (
              <article className="panel" key={id}>
                <div className="card-top">
                  <span className="tile">
                    <LabIcon size={iconSize} />
                  </span>
                  <span className="availability">{t.soon}</span>
                </div>
                <h3>{name}</h3>
                <small>{t[level]}</small>
                <p>{description[language]}</p>
                <div className="tags">
                  {concepts.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </article>
            ),
          )}
        </div>
      </section>
      {home && (
        <section>
          <h2>{t.how}</h2>
          <div className="lab-grid">
            {t.steps.map(([name, detail], i) => (
              <div key={name}>
                <h3>
                  <span className="label">0{i + 1}</span> {name}
                </h3>
                <p>{detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
export function Overview({
  language,
  progress,
  completed,
  tour,
  setTour,
}: Props & {
  completed: string[];
  tour: boolean;
  setTour: (open: boolean) => void;
}) {
  const t = words[language];
  return (
    <>
      <div className="overview">
        <p className="label">
          {language === "en" ? "Learn by Path" : "Path se seekhein"}
        </p>
        <h1>{javascriptLab.name}</h1>
        <p className="lead">{t.goal}</p>
        <p>{t.before}</p>
        <Link className="primary" to={progress.next.url}>
          {progress.done
            ? t.revisitLesson
            : progress.started
              ? t.active + " · " + progress.next.title[language]
              : t.startLesson}
          <ArrowRight size={17} />
        </Link>
        <p>
          <Link className="crumb" to="/labs/react">
            {language === "en"
              ? "Apply these concepts in React Lab"
              : "React Lab mein ye concepts aazmao"}{" "}
            →
          </Link>
        </p>
        <aside>
          <button aria-expanded={tour} onClick={() => setTour(!tour)}>
            {tour ? t.tour + " · " + t.skip : t.replay}
          </button>
          {tour && <p>{t.guide}</p>}
        </aside>
      </div>
      <section className="panel syllabus">
        <div className="panelHead">
          <span className="js">JS</span>
          <div>
            <p className="label">
              {language === "en" ? "Learn by Topic" : "Topic se seekhein"}
            </p>
            <h2>{t.choose}</h2>
          </div>
        </div>
        <ol>
          {topics.map(({ icon: Icon, name, slug }, i) => {
            const group = published.filter((p) => p.slug === slug);
            const done = group.filter((p) =>
              completed.includes(p.content.id),
            ).length;
            return (
              <li key={slug}>
                <Link to={lab + "/" + slug}>
                  <span className="number">0{i + 1}</span>
                  <span className="tile">
                    <Icon size={20} />
                  </span>
                  {name}
                  <small>
                    {done === group.length ? (
                      <CheckCircle2 aria-label={t.finished} size={18} />
                    ) : (
                      done + "/" + group.length
                    )}{" "}
                    · {group.reduce((sum, p) => sum + p.content.minutes, 0)} min
                  </small>
                  <ChevronRight size={16} />
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}

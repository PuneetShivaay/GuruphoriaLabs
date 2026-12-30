import { units } from "./lesson/curriculum";
import { topics, lessonPath } from "../../content";
import { lessons } from "./lesson/lessons";

export const published = topics.flatMap((topic) => {
  const lesson = lessons[topic.slug];
  const introductoryLesson = lesson
    ? [{ ...topic, key: topic.slug, content: lesson, url: lessonPath(topic) }]
    : [];
  const additionalLessons = units
    .filter((unit) => unit.topic === topic.slug)
    .map(({ lesson, title, content }) => ({
      ...topic,
      lesson,
      title,
      content,
      key: lesson,
      url: lessonPath({ ...topic, lesson }),
    }));
  return topic.slug === "event-loop"
    ? [...additionalLessons, ...introductoryLesson]
    : [...introductoryLesson, ...additionalLessons];
});

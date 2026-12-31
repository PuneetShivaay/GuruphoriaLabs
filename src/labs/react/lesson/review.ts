import { createContext, useContext } from "react";
import type { Attempt } from "../../../features/prediction/scoring";
export type Confidence = "ready" | "practice";
import { useReactHistory, changeReact } from "../../../features/history/store";
const event = () => ({ uid: crypto.randomUUID(), at: Date.now() });
export function useReviewState() {
  const { attempts, ratings, scores } = useReactHistory();
  const results: Record<number, number[]> = {};
  for (const { index, score } of scores) (results[index] ??= []).push(score);
  return {
    attempts,
    results,
    ratings,
    record: (attempt: Attempt) =>
      changeReact((h) => ({
        ...h,
        attempts: [...h.attempts, { ...attempt, ...event() }],
      })),
    rate: (id: string, value: Confidence) =>
      changeReact((h) => ({ ...h, ratings: { ...h.ratings, [id]: value } })),
    submit: (index: number, score: number) =>
      changeReact((h) => ({
        ...h,
        scores: [...h.scores, { index, score, ...event() }],
      })),
  };
}
export const ReviewContext = createContext<ReturnType<
  typeof useReviewState
> | null>(null);
export function useReview() {
  const value = useContext(ReviewContext);
  if (!value) throw Error("Missing React course review provider");
  return value;
}

import { createContext, useContext, useState } from "react";
import type { Attempt } from "../../../features/prediction/scoring";
export type Confidence = "ready" | "practice";
export function useReviewState() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [results, setResults] = useState<Record<number, number[]>>({});
  const [ratings, setRatings] = useState<Record<string, Confidence>>({});
  return {
    attempts,
    results,
    ratings,
    record: (attempt: Attempt) =>
      setAttempts((previous) => [...previous, attempt]),
    rate: (id: string, value: Confidence) =>
      setRatings((previous) => ({ ...previous, [id]: value })),
    submit: (index: number, score: number) =>
      setResults((previous) => ({
        ...previous,
        [index]: [...(previous[index] ?? []), score],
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

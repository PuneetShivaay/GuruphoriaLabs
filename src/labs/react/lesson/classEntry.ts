import { createContext, useContext, useEffect } from "react";
import type { usePlayback } from "../../../features/playback/usePlayback";
export const ClassEntry = createContext<{
  inactive: boolean;
  enter: (variant: number) => void;
} | null>(null);
export function useLearnerPause(player: ReturnType<typeof usePlayback>) {
  const inactive = useContext(ClassEntry)?.inactive ?? false;
  useEffect(() => {
    if (inactive && player.running) player.pause();
  }, [inactive, player]);
  return inactive;
}

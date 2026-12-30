import { useEffect, useEffectEvent, useState } from "react";

export function useAutoRun(dirty: boolean, source: string, run: () => void) {
  const [automatic, setAutomatic] = useState(false);
  const execute = useEffectEvent(run);
  useEffect(() => {
    if (!automatic || !dirty || !source.trim()) return;
    const timer = window.setTimeout(() => execute(), 600);
    return () => window.clearTimeout(timer);
  }, [automatic, dirty, source]);
  return { automatic, setAutomatic };
}

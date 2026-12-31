import { useCallback, useEffect, useState } from "react";
import type { usePlayback } from "../playback/usePlayback";

export function usePresentation(
  active: boolean,
  player: ReturnType<typeof usePlayback>,
  length: number,
  lines: number,
  shortcuts = true,
) {
  const [guide, setGuide] = useState(false);
  const [visible, setVisible] = useState(0);
  const [all, setAll] = useState(false);
  const cover = useCallback(() => {
    setGuide(false);
    setVisible(0);
    setAll(false);
  }, []);
  function toggleOutput() {
    setVisible(0);
    setAll(!all);
  }
  function reveal() {
    if (!all && visible < lines) setVisible(visible + 1);
  }
  useEffect(() => {
    if (!active || !shortcuts) return;
    function handle(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey ||
        event.isComposing
      )
        return;
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("input,textarea,select,[contenteditable],.cm-editor")
      )
        return;
      const key = event.key.toLowerCase();
      if (
        key === " " &&
        target instanceof Element &&
        target.closest("button,a,summary")
      )
        return;
      if (
        !length ||
        ![" ", "arrowleft", "arrowright", "r", "o", "g"].includes(key)
      )
        return;
      event.preventDefault();
      if (event.repeat && key !== "arrowleft" && key !== "arrowright") return;
      switch (key) {
        case " ":
          if (player.running) player.pause();
          else player.play();
          break;
        case "arrowleft":
          player.seek(player.index - 1);
          break;
        case "arrowright":
          player.seek(player.index + 1);
          break;
        case "r":
          player.seek(0);
          break;
        case "o":
          if (!all) setVisible((n) => (n < lines ? n + 1 : n));
          break;
        case "g":
          setGuide((value) => !value);
          break;
      }
    }
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [active, player, length, all, lines, shortcuts]);
  return {
    guide: !active || guide,
    toggleGuide: () => setGuide(!guide),
    all: !active || all,
    toggleOutput,
    hideOutput: () => {
      setVisible(0);
      setAll(false);
    },
    visible,
    reveal,
    cover,
    canReveal: visible < lines && !all,
  };
}
export type Presentation = ReturnType<typeof usePresentation>;

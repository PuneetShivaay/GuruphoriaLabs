import type { TraceEvent } from "../engine/model";

export type Dependency = "count" | "once" | "always";
export type Options = {
  dependency: Dependency;
  cleanup: boolean;
  memo: boolean;
  strict: boolean;
};

export const defaultOptions: Options = {
  dependency: "count",
  cleanup: true,
  memo: false,
  strict: false,
};

// This example is data for the controlled interpreter. Never import or execute it.
export function effectsDemo(options: Options) {
  const deps = { count: ", [count]", once: ", []", always: "" }[
    options.dependency
  ];
  const child = `({ count }) => {
  useEffect(() => {
    document.title = "Count " + count;
    const id = setInterval(() => {}, 1000);${
      options.cleanup
        ? `
    return () => {
      clearInterval(id);
      document.title = "Closed " + count;
    };`
        : ""
    }
  }${deps});
  return <p>{count}</p>;
}`;
  return `const Display = ${options.memo ? "React.memo(" + child + ")" : child};

function App() {
  const [count, setCount] = useState(0);
  const [other, setOther] = useState(0);
  return <div>
    <button onClick={() => setOther(other + 1)}>
      Other {other}
    </button>
    <button onClick={() => setCount(count + 1)}>
      Count {count}
    </button>
    <Display count={count} />
  </div>;
}`;
}

export function lifecycleSteps(trace: TraceEvent[]) {
  return trace.filter(
    (event) =>
      "reason" in event ||
      event.phase === "memo" ||
      (event.phase === "unmount" && event.component.endsWith("/Display")),
  );
}

export function describeEffect(
  event: ReturnType<typeof lifecycleSteps>[number],
  en: boolean,
) {
  switch (event.phase) {
    case "setup":
      if (event.reason === "strict")
        return en
          ? "Strict Mode repeats setup to expose missing cleanup."
          : "Strict Mode mein setup phir chalta hai. Cleanup na ho to extra timer bachega.";
      if (event.reason === "mount")
        return en
          ? "After the first commit, the effect captures count and starts a virtual interval."
          : "Pehle commit ke baad effect count ko yaad rakhta hai aur virtual timer shuru karta hai.";
      return event.reason === "always"
        ? en
          ? "Without a dependency list, setup runs after every committed render."
          : "Dependency list ke bina har committed render ke baad setup chalta hai."
        : en
          ? "The dependency changed. Setup now captures the new count."
          : "Dependency badli. Ab setup naya count yaad rakhta hai.";
    case "skip":
      return en
        ? "Display rendered, but its dependencies are unchanged. The previous effect stays active."
        : "Display render hua, lekin dependencies wahi hain. Purana effect chalta rahega.";
    case "memo":
      return en
        ? "The parent changed, but Display received the same props. Memo skipped its render."
        : "Parent badla, par Display ke props wahi hain. Memo ne render chhod diya.";
    case "cleanup":
      return event.reason === "unmount"
        ? en
          ? "The last cleanup releases the interval using the value captured at setup."
          : "Aakhri cleanup purana timer hataata hai aur setup wali value padhta hai."
        : en
          ? "Cleanup reads the previous snapshot and clears its interval before the next setup."
          : "Agla setup chalne se pehle cleanup purana snapshot padhta hai aur timer hataata hai.";
    case "unmount":
      return en
        ? "Display has left the tree. Only a returned cleanup can release the interval."
        : "Display tree se hat gaya. Timer hataane ke liye cleanup return karna hoga.";
  }
}

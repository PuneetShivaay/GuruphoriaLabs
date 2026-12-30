import { pair, example, type Foundation } from "./examples";
import type { TraceEvent } from "../engine/model";

function titleExample(dependencies: string, step = 1) {
  return `function App() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    document.title = "Count " + count;
  }${dependencies});
  return (
    <button onClick={() => setCount(count + ${step})}>
      Count {count}
    </button>
  );
}`;
}
function timerExample(cleanup: boolean, fixed = false) {
  return `function App() {
  const [delay, setDelay] = useState(1000);
  useEffect(() => {
    const id = setInterval(() => {}, ${fixed ? "1000" : "delay"});${
      cleanup
        ? `
    return () => {
      clearInterval(id);
    };`
        : ""
    }
  }, [${fixed ? "" : "delay"}]);
  return (
    <button onClick={() => setDelay(500)}>
      Delay {delay}
    </button>
  );
}`;
}

export const effectLessons: Foundation[] = [
  {
    id: "9",
    title: "Dependencies",
    group: "Effects",
    model: "title",
    url: "/preview/react/effects/dependencies",
    minutes: 9,
    clicks: 1,
    goal: pair(
      "Compare the button and the virtual tab title after a click.",
      "Click ke baad button aur virtual tab ka title milao.",
    ),
    teacher: pair(
      "Pause at the second commit. Why does the title still show the old count?",
      "Doosre commit par roko. Title mein abhi bhi purana count kyun hai?",
    ),
    interview: pair(
      "How does React decide whether an effect runs again?",
      "React kaise tay karta hai ki effect phir chalega?",
    ),
    answer: pair(
      "React compares each dependency with its previous value using Object.is. Without a list the effect runs after every committed render.",
      "React har dependency ko pichhli value se Object.is se milata hai. List na ho toh har committed render ke baad effect chalta hai.",
    ),
    fix: pair(
      "Include count in the dependency list because the effect reads it.",
      "Effect count padhta hai, isliye list mein count daalo.",
    ),
    examples: [
      example(
        titleExample(", [count]"),
        "Count 1",
        ["Count 0", "Count 1", "Count 2"],
        pair(
          "The count changed from 0 to 1. The effect updates the title after commit.",
          "Count 0 se 1 hua. Commit ke baad effect title badalta hai.",
        ),
      ),
      example(
        titleExample("", 2),
        "Count 2",
        ["Count 2", "Count 1", "Count 0"],
        pair(
          "There is no dependency list. Each commit runs the effect, including the jump to two.",
          "Dependency list nahi hai. Har commit ke baad effect chalta hai, count 2 par bhi.",
        ),
      ),
      example(
        titleExample(", []"),
        "Count 0",
        ["Count 1", "Count 2", "Count 0"],
        pair(
          "The empty list stays equal. The button changes but the effect skips the update.",
          "Khaali list wahi hai. Button badla par effect dobara nahi chala.",
        ),
      ),
    ],
  },
  {
    id: "10",
    title: "Cleanup",
    group: "Effects",
    model: "timer",
    url: "/preview/react/effects/cleanup",
    minutes: 10,
    clicks: 1,
    goal: pair(
      "Change the delay, then unmount App. Track each virtual interval by ID.",
      "Delay badlo aur App hatao. Har virtual timer ko ID se dekho.",
    ),
    teacher: pair(
      "Pause at cleanup. Which timer ID did the old effect capture?",
      "Cleanup par roko. Purane effect ne kaunsi timer ID rakhi thi?",
    ),
    interview: pair(
      "When does React run an effect’s cleanup?",
      "React effect ka cleanup kab chalata hai?",
    ),
    answer: pair(
      "Before replacing the effect when dependencies change, and once more when the component unmounts.",
      "Dependencies badlein toh naye setup se pehle aur phir component hatne par.",
    ),
    fix: pair(
      "Return a cleanup that clears the ID created by that setup.",
      "Har setup ki ID ko usi ke cleanup mein clear karo.",
    ),
    examples: [
      example(
        timerExample(true),
        "0",
        ["1", "0", "2"],
        pair(
          "Cleanup clears the first timer before replacement and clears the second on unmount.",
          "Pehla timer naye setup se pehle aur doosra unmount par saaf hua.",
        ),
      ),
      example(
        timerExample(true, true),
        "0",
        ["2", "1", "0"],
        pair(
          "The fixed timer stays at 1000 ms through the update. Unmount clears it.",
          "Fixed timer update ke baad bhi 1000 ms raha. Unmount par saaf hua.",
        ),
      ),
      example(
        timerExample(false),
        "2",
        ["2", "0", "1"],
        pair(
          "Both intervals survive because neither setup returned cleanup.",
          "Dono timers bach gaye kyunki kisi setup ne cleanup nahi diya.",
        ),
      ),
    ],
  },
];

export function effectSnapshot(trace: TraceEvent[]) {
  const effects = trace.filter((event) => "reason" in event);
  const current = effects.at(-1);
  return {
    title: current?.title ?? "",
    timers: current?.intervals ?? [],
    current,
    previous: effects.at(-2),
    unmounted: trace.some(
      (event) => event.phase === "unmount" && event.component === "/App",
    ),
  };
}

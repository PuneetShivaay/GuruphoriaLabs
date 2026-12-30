import type { Language } from "../../../content";
import { previewPath } from "./batching";
type Copy = Record<Language, string>;
function pair(en: string, hi: string): Copy {
  return { en, "hi-Latn": hi };
}
export type Example = {
  source: string;
  expected: string;
  choices: string[];
  why: Copy;
};
function example(
  source: string,
  expected: string,
  choices: string[],
  why: Copy,
): Example {
  return { source, expected, choices, why };
}
export type Foundation = {
  id: string;
  title: string;
  group: string;
  url: string;
  minutes: number;
  goal: Copy;
  teacher: Copy;
  interview: Copy;
  answer: Copy;
  fix: Copy;
  examples: [Example, Example, Example];
  clicks: number;
};
const welcome = (name: string, greeting: string) => `function Welcome() {
  const name = "${name}";
  return <h2>${greeting}</h2>;
}

function App() {
  return <Welcome />;
}`;
const card = (
  name: string,
  score: string,
  prop = "score",
) => `function Student({ name, score }) {
  return (
    <article>
      <h2>{name}</h2>
      <p>Score: {score}</p>
    </article>
  );
}

function App() {
  return <Student name="${name}"
    ${prop}={${score}} />;
}`;
const counter = (expression: string) => `function App() {
  const local = 0;
  const [count, setCount] =
    useState(0);
  return (
    <button onClick={() =>
      setCount(${expression})}>
      Local {local} / State {count}
    </button>
  );
}`;
const like = (
  initial: number,
  step: number,
  record: string,
) => `function App() {
  const [likes, setLikes] =
    useState(${initial});
  const [before, setBefore] =
    useState(${initial});
  return (
    <button onClick={() => {
      setLikes(likes + ${step});
      setBefore(${record});
    }}>
      Likes {likes} / Before {before}
    </button>
  );
}`;
export const foundations: Foundation[] = [
  {
    id: "1",
    group: "Fundamentals",
    title: "JSX and rendering",
    url: "/preview/react/fundamentals/jsx",
    minutes: 5,
    clicks: 0,
    goal: pair(
      "Trace a welcome message from JSX to the screen.",
      "JSX se screen tak welcome message ka safar dekho.",
    ),
    teacher: pair(
      "Pause at Welcome. When will the heading appear?",
      "Welcome par roko. Heading kab dikhegi?",
    ),
    interview: pair(
      "How do render and commit differ?",
      "Render aur commit mein kya fark hai?",
    ),
    answer: pair(
      "Render calculates the next UI. Commit applies the resulting changes to the screen.",
      "Render agla UI banata hai. Commit uske badlaav screen par dikhata hai.",
    ),
    fix: pair(
      "Put name inside braces so JSX reads its value.",
      "name ko braces mein likho taaki JSX uski value padhe.",
    ),
    examples: [
      example(
        welcome("Asha", "Hello, {name}!"),
        "Hello, Asha!",
        ["Hello, name!", "Hello, Asha!", "Welcome"],
        pair(
          "JSX reads name inside braces. The heading appears at commit.",
          "Braces mein JSX name ki value padhta hai. Heading commit par dikhti hai.",
        ),
      ),
      example(
        welcome("Kiran", "Welcome, {name}!"),
        "Welcome, Kiran!",
        ["Welcome, Kiran!", "Welcome, Asha!", "Welcome, {name}!"],
        pair(
          "Welcome reads its own local constant, Kiran.",
          "Welcome apni local value Kiran padhta hai.",
        ),
      ),
      example(
        welcome("Asha", "Hello, name!"),
        "Hello, name!",
        ["Hello, Asha!", "Hello, name!", "Hello!"],
        pair(
          "Without braces, name is literal text.",
          "Braces ke bina name seedha text hai.",
        ),
      ),
    ],
  },
  {
    id: "2",
    group: "Fundamentals",
    title: "Props and component tree",
    url: "/preview/react/fundamentals/props",
    minutes: 6,
    clicks: 0,
    goal: pair(
      "Follow a student’s name and score from App into a card.",
      "App se student card tak naam aur score ko dekho.",
    ),
    teacher: pair(
      "Which component supplies the score and which one displays it?",
      "Score kaun bhejta hai aur kaun dikhata hai?",
    ),
    interview: pair(
      "Can a child change its own props?",
      "Kya child apne props badal sakta hai?",
    ),
    answer: pair(
      "Props are read-only inputs. A parent can render the child again with new values.",
      "Props read-only inputs hain. Parent nayi values ke saath child ko phir render kar sakta hai.",
    ),
    fix: pair(
      "Pass score instead of points to match the child’s parameter.",
      "Child ke parameter se match karne ke liye points ki jagah score bhejo.",
    ),
    examples: [
      example(
        card("Riya", "8"),
        "Riya Score: 8",
        ["Riya Score: 0", "Student Score: 8", "Riya Score: 8"],
        pair(
          "App supplies both props. Student reads them by name.",
          "App dono props deta hai. Student unhe naam se padhta hai.",
        ),
      ),
      example(
        card("Kabir", "6 + 3"),
        "Kabir Score: 9",
        ["Kabir Score: 6 + 3", "Kabir Score: 9", "Riya Score: 9"],
        pair(
          "App evaluates 6 + 3 before passing 9 as score.",
          "App pehle 6 + 3 karta hai aur score mein 9 bhejta hai.",
        ),
      ),
      example(
        card("Riya", "8", "points"),
        "Riya Score:",
        ["Riya Score:", "Riya Score: 8", "Riya Score: 0"],
        pair(
          "Student expects score. A prop called points leaves that spot blank.",
          "Student ko score chahiye. points bhejne par score khaali rehta hai.",
        ),
      ),
    ],
  },
  {
    id: "3",
    group: "State and events",
    title: "Variables and state",
    url: "/preview/react/state-and-events/variables",
    minutes: 6,
    clicks: 2,
    goal: pair(
      "Click twice. Which value survives a new render?",
      "Do baar click karo. Agle render mein kaunsi value yaad rahegi?",
    ),
    teacher: pair(
      "Where does the second click get its starting value?",
      "Doosre click ki shuruaat kis value se hoti hai?",
    ),
    interview: pair(
      "Why use state for a counter?",
      "Counter ke liye state kyun?",
    ),
    answer: pair(
      "React remembers state between renders. Each call to App creates a fresh local constant.",
      "React state yaad rakhta hai. App har render mein local dobara banata hai.",
    ),
    fix: pair(
      "Add one to count so the next click builds on the saved value.",
      "Saved value badhaane ke liye count mein ek jodo.",
    ),
    examples: [
      example(
        counter("count + 1"),
        "Local 0 / State 2",
        ["Local 2 / State 2", "Local 0 / State 2", "Local 0 / State 1"],
        pair(
          "Each render creates local at zero. React remembers both increments.",
          "Har render mein local zero hai. React dono increments yaad rakhta hai.",
        ),
      ),
      example(
        counter("count + 2"),
        "Local 0 / State 4",
        ["Local 0 / State 4", "Local 0 / State 2", "Local 4 / State 4"],
        pair(
          "Two clicks each add two to the stored count.",
          "Dono clicks count mein do-do jodte hain.",
        ),
      ),
      example(
        counter("local + 1"),
        "Local 0 / State 1",
        ["Local 0 / State 2", "Local 1 / State 1", "Local 0 / State 1"],
        pair(
          "Both clicks read local as zero and request one.",
          "Dono clicks local ko zero padhkar ek maangte hain.",
        ),
      ),
    ],
  },
  {
    id: "4",
    group: "State and events",
    title: "Events and snapshots",
    url: "/preview/react/state-and-events/snapshots",
    minutes: 7,
    clicks: 1,
    goal: pair(
      "Follow one Like click. What can its handler see?",
      "Ek Like click dekho. Handler ko kya dikhta hai?",
    ),
    teacher: pair(
      "Pause after setLikes. What does likes mean on the next line?",
      "setLikes ke baad roko. Agli line mein likes kya hai?",
    ),
    interview: pair(
      "When does a handler see updated state?",
      "Handler ko nayi state kab dikhti hai?",
    ),
    answer: pair(
      "A new render creates a handler with the new snapshot. The running handler keeps its original values.",
      "Naya render naye snapshot ka handler banata hai. Chal rahe handler ki values wahi rehti hain.",
    ),
    fix: pair(
      "Save likes directly to record the total before the click.",
      "Click se pehle ka total rakhne ke liye seedha likes save karo.",
    ),
    examples: [
      example(
        like(0, 1, "likes"),
        "Likes 1 / Before 0",
        ["Likes 1 / Before 1", "Likes 0 / Before 0", "Likes 1 / Before 0"],
        pair(
          "Both setters read the same snapshot. The handler still sees zero.",
          "Dono setters wahi snapshot padhte hain. Handler ko abhi bhi zero dikhta hai.",
        ),
      ),
      example(
        like(4, 2, "likes"),
        "Likes 6 / Before 4",
        ["Likes 6 / Before 4", "Likes 6 / Before 6", "Likes 4 / Before 4"],
        pair(
          "The handler reads four even after requesting six.",
          "Chhah maangne ke baad bhi handler chaar padhta hai.",
        ),
      ),
      example(
        like(0, 1, "likes + 1"),
        "Likes 1 / Before 1",
        ["Likes 1 / Before 0", "Likes 1 / Before 1", "Likes 2 / Before 1"],
        pair(
          "Both expressions add one, so Before loses the old total.",
          "Dono expressions ek jodte hain, isliye Before mein purana total nahi bachta.",
        ),
      ),
    ],
  },
];
export const outline: {
  id: string;
  title: string;
  group: string;
  url?: string;
}[] = [
  ...foundations.map(({ id, title, group, url }) => ({
    id,
    title,
    group,
    url,
  })),
  {
    id: "5",
    title: "State updates & batching",
    group: "State updates",
    url: previewPath,
  },
  { id: "6", title: "Objects and arrays", group: "State updates" },
  {
    id: "7",
    title: "Parent and child renders",
    group: "Rendering and communication",
  },
  { id: "8", title: "Lifting state", group: "Rendering and communication" },
  { id: "9", title: "Dependencies", group: "Effects" },
  { id: "10", title: "Cleanup", group: "Effects" },
];

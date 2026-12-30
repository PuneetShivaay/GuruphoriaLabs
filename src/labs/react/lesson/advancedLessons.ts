import { cartSource } from "../engine/cart";
import { pair, example, type Foundation } from "./examples";
const parent = (
  memo: boolean,
  changing: boolean,
) => `const Score = ${memo ? "React.memo(" : ""}({ value }) => {
  return <p>Score {value}</p>;
}${memo ? ")" : ""};

function App() {
  const [round, setRound] =
    useState(0);
  return (
    <article>
      <button onClick={() =>
        setRound(round + 1)}>
        Round {round}
      </button>
      <Score value={${changing ? "round" : "8"}} />
    </article>
  );
}`;
const temperature = (
  start: number,
  step: number,
  stale = false,
) => `function Celsius({ value, raise }) {
  return <button onClick={raise}>C {value}</button>;
}
function Fahrenheit({ value }) {
  return <p>F {value}</p>;
}
function App() {
  const [degrees, setDegrees] =
    useState(${start});${stale ? "\n  const [fahrenheit, setFahrenheit] = useState(32);" : ""}
  return (
    <article>
      <Celsius value={degrees}
        raise={() => setDegrees(degrees + ${step})} />
      <Fahrenheit value={${stale ? "fahrenheit" : "degrees * 1.8 + 32"}} />
    </article>
  );
}`;
export const advancedLessons: Foundation[] = [
  {
    id: "6",
    group: "State updates",
    model: "cart",
    title: "Objects and arrays",
    url: "/preview/react/state-updates/cart",
    minutes: 9,
    clicks: 1,
    goal: pair(
      "Track the cart array and its first item. Which references change?",
      "Cart array aur pehle item ko dekho. Kaun se references badle?",
    ),
    teacher: pair(
      "Compare Guided and Practice. When can the first item be reused?",
      "Guide aur Practice dekho. Pehla item kab reuse hoga?",
    ),
    interview: pair(
      "Does spreading an array copy each object?",
      "Kya spread har object ki copy banata hai?",
    ),
    answer: pair(
      "Spread copies the array shallowly. Replace the changed object too.",
      "Spread shallow copy banata hai. Badla hua object bhi copy karo.",
    ),
    fix: pair(
      "Copy the array and replace the changed item with a new object.",
      "Array copy karo aur badle item ka naya object banao.",
    ),
    examples: [
      example(
        cartSource("replace"),
        "Items 1 / First 2",
        ["Items 1 / First 1", "Items 1 / First 2", "Items 2 / First 1"],
        pair(
          "Both references change from A to B. The first quantity increases.",
          "Dono references A se B hue. Pehli quantity badhi.",
        ),
      ),
      example(
        cartSource("append"),
        "Items 2 / First 1",
        ["Items 2 / First 1", "Items 1 / First 2", "Items 2 / First 2"],
        pair(
          "The new array B shares the unchanged first item A.",
          "Naya array B pehle item A ko reuse karta hai.",
        ),
      ),
      example(
        cartSource("mutate"),
        "Items 1 / First 1",
        ["Items 1 / First 2", "Items 2 / First 1", "Items 1 / First 1"],
        pair(
          "The object changed in memory but the same array A was returned. The screen stays stale.",
          "Object badla par array A wahi raha. Screen purani reh gayi.",
        ),
      ),
    ],
  },
  {
    id: "7",
    group: "Rendering and communication",
    model: "renders",
    title: "Parent and child renders",
    url: "/preview/react/rendering/children",
    minutes: 8,
    clicks: 1,
    goal: pair(
      "Follow App and Score through a round. Compare renders with React.memo.",
      "Ek round mein App aur Score dekho. React.memo se compare karo.",
    ),
    teacher: pair(
      "Does the same score on screen mean Score skipped rendering?",
      "Wahi score dikhne ka matlab render skip hua?",
    ),
    interview: pair(
      "When can memo skip a parent-driven render?",
      "Parent ke render par memo kab skip kar sakta hai?",
    ),
    answer: pair(
      "When props compare equal, memo can reuse the result. Local state can still trigger a render.",
      "Props same hon to memo result reuse kar sakta hai. Local state phir bhi render kara sakti hai.",
    ),
    fix: pair(
      "Pass the current round when Score should follow it. Memo cannot fix a hard-coded value.",
      "Score ko round bhejo. Memo fixed value ko nahi badalta.",
    ),
    examples: [
      example(
        parent(true, true),
        "Round 1 Score 1",
        ["Round 1 Score 0", "Round 1 Score 1", "Round 0 Score 0"],
        pair(
          "A changed value prop makes Score render again despite memo.",
          "Value badli toh memo ke saath bhi Score dobara render hua.",
        ),
      ),
      example(
        parent(false, false),
        "Round 1 Score 8",
        ["Round 1 Score 1", "Round 0 Score 8", "Round 1 Score 8"],
        pair(
          "Without memo, Score renders again even though its value stays eight.",
          "Memo ke bina Score phir render hua, value aath hi rahi.",
        ),
      ),
      example(
        parent(true, false),
        "Round 1 Score 8",
        ["Round 1 Score 8", "Round 1 Score 1", "Round 0 Score 8"],
        pair(
          "The fixed prop stays eight. Memo reuses Score while App updates.",
          "Fixed prop aath hai. App badla lekin memo ne Score reuse kiya.",
        ),
      ),
    ],
  },

  {
    id: "8",
    group: "Rendering and communication",
    model: "temperature",
    title: "Lifting state",
    url: "/preview/react/rendering/temperature",
    minutes: 9,
    clicks: 1,
    goal: pair(
      "Keep two temperature readings in sync with one parent value.",
      "Parent ki ek value se dono temperatures sync rakho.",
    ),
    teacher: pair(
      "Which child owns the update and where is the shared value stored?",
      "Kaun sa child update bhejta hai aur shared value kahan hai?",
    ),
    interview: pair(
      "Where should siblings share state?",
      "Siblings ka shared state kahan rakhein?",
    ),
    answer: pair(
      "Lift it to their closest common parent. Pass values down and callbacks to request updates.",
      "Common parent mein rakho. Values neeche bhejo aur callback se update maango.",
    ),
    fix: pair(
      "Derive Fahrenheit from degrees on every render.",
      "Har render mein degrees se Fahrenheit nikaalo.",
    ),
    examples: [
      example(
        temperature(0, 10),
        "C 10 F 50",
        ["C 10 F 32", "C 0 F 50", "C 10 F 50"],
        pair(
          "Celsius calls the parent setter. Both children receive fresh values.",
          "Celsius parent setter bulata hai. Dono children ko nayi values milti hain.",
        ),
      ),
      example(
        temperature(20, 5),
        "C 25 F 77",
        ["C 25 F 77", "C 25 F 68", "C 20 F 77"],
        pair(
          "App converts 25 degrees with 25 × 1.8 + 32.",
          "App 25 × 1.8 + 32 se value nikaalta hai.",
        ),
      ),
      example(
        temperature(0, 10, true),
        "C 10 F 32",
        ["C 10 F 50", "C 10 F 32", "C 0 F 32"],
        pair(
          "The separate Fahrenheit state never received an update.",
          "Alag Fahrenheit state ko update nahi mila.",
        ),
      ),
    ],
  },
];

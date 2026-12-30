import { pair } from "./examples";
type Kind = "Concept" | "Predict" | "Debug";
function question(
  kind: Kind,
  en: string,
  hi: string,
  options: string,
  correct: number,
  why: string,
  reason: string,
) {
  return {
    kind,
    prompt: pair(en, hi),
    options: options.split("|"),
    correct,
    why: pair(why, reason),
  };
}
export const assessments = [
  [
    question(
      "Concept",
      "Which phase applies changes to the screen?",
      "Screen par badlaav kab lagte hain?",
      "Render|Commit|Event",
      1,
      "Commit applies the calculated UI.",
      "Commit mein UI ke badlaav lagte hain.",
    ),
    question(
      "Concept",
      "Where does a child receive its inputs?",
      "Child ko inputs kahan milte hain?",
      "Props|DOM|Effect",
      0,
      "The parent passes props.",
      "Parent props bhejta hai.",
    ),
    question(
      "Predict",
      "name is Tara. What does <p>name</p> show?",
      "name Tara hai. <p>name</p> kya dikhata hai?",
      "Tara|null|name",
      2,
      "Plain JSX text stays literal.",
      "Bina braces ke text wahi rehta hai.",
    ),
    question(
      "Predict",
      "What does <Card score={7+2}/> pass as score?",
      "<Card score={7+2}/> mein score kya milega?",
      "7+2|9|7",
      1,
      "The expression is evaluated before passing the prop.",
      "Prop bhejne se pehle expression solve hota hai.",
    ),
    question(
      "Debug",
      "Card reads score but receives points. Which prop should the parent send?",
      "Card score padhta hai par points milta hai. Kaunsa prop bhejein?",
      "score|points|total",
      0,
      "Prop names must match.",
      "Prop ka naam match hona chahiye.",
    ),
  ],
  [
    question(
      "Concept",
      "Which value persists across renders of the same component?",
      "Ek hi component ke renders ke beech kya yaad rehta hai?",
      "Local const|State|Event",
      1,
      "React keeps state for the mounted component.",
      "React mounted component ki state rakhta hai.",
    ),
    question(
      "Concept",
      "Which value does a handler read immediately after setCount?",
      "setCount ke turant baad handler kya padhta hai?",
      "Next render|Pending queue|Current snapshot",
      2,
      "A handler captures its render.",
      "Handler apne render ki value rakhta hai.",
    ),
    question(
      "Predict",
      "Start at 2. Two separate clicks each add 3. Final count?",
      "2 se shuru karo. Do alag clicks mein 3 jodo. Ant mein?",
      "8|5|6",
      0,
      "The second click starts at five.",
      "Doosra click paanch se shuru hota hai.",
    ),
    question(
      "Predict",
      "likes is 7. After setLikes(9), setBefore(likes) stores what?",
      "likes 7 hai. setLikes(9) ke baad setBefore(likes) kya rakhega?",
      "9|7|16",
      1,
      "Both setters use the same snapshot.",
      "Dono setters wahi snapshot padhte hain.",
    ),
    question(
      "Debug",
      "local resets to zero. Which expression increments saved count?",
      "local har baar zero hai. Saved count kaise badhega?",
      "local + 1|local|count + 1",
      2,
      "Read from count to build on the previous value.",
      "Pichhli value mein jodne ke liye count padho.",
    ),
  ],
  [
    question(
      "Concept",
      "What receives the pending value in a queue?",
      "Queue mein pending value kise milti hai?",
      "Updater function|JSX tag|Local const",
      0,
      "React passes each intermediate result to the next updater.",
      "React beech ka result agle updater ko deta hai.",
    ),
    question(
      "Concept",
      "What does [...cart] create?",
      "[...cart] kya banata hai?",
      "Deep copy|Shallow copy|Same array",
      1,
      "The array is new but items can be shared.",
      "Array naya hai par items wahi ho sakte hain.",
    ),
    question(
      "Predict",
      "count is 4. Two setCount(count + 1) calls in one click give?",
      "count 4 hai. Ek click mein do setCount(count + 1) ka result?",
      "6|4|5",
      2,
      "Both replacements request five.",
      "Dono replacements paanch maangte hain.",
    ),
    question(
      "Predict",
      "Start at 3. Queue n => n + 2 then n => n + 1.",
      "3 se shuru karo. Pehle n => n + 2 phir n => n + 1.",
      "5|6|4",
      1,
      "The pending value goes from three to five to six.",
      "Pending value teen se paanch phir chhah hoti hai.",
    ),
    question(
      "Debug",
      "Which update avoids mutating a nested item?",
      "Andar ka item mutate hone se kaise bachega?",
      "Copy array + item|Copy array only|Reuse both",
      0,
      "Copy every changed level.",
      "Har badla hua level copy karo.",
    ),
  ],

  [
    question(
      "Concept",
      "Where should two siblings share one value?",
      "Do siblings ek value kahan rakhein?",
      "First child|Second child|Common parent",
      2,
      "The common parent can supply both children.",
      "Common parent dono ko value deta hai.",
    ),
    question(
      "Concept",
      "What can let memo skip a parent-driven render?",
      "Parent render par memo kab skip kar sakta hai?",
      "Changed props|Equal props|New key",
      1,
      "Equal props allow reuse when other inputs are stable.",
      "Baaki inputs stable hon toh same props par reuse ho sakta hai.",
    ),
    question(
      "Predict",
      "A regular child renders once, then its parent renders again. Total child calls in our model?",
      "Child ek baar render hua. Parent phir render hua. Model mein aam child kitni baar chala?",
      "2|1|0",
      0,
      "The parent calls the regular child again.",
      "Parent normal child ko phir bulata hai.",
    ),
    question(
      "Predict",
      "Celsius becomes 30. What is C × 1.8 + 32?",
      "Celsius 30 hai. C × 1.8 + 32 kitna hai?",
      "62|54|86",
      2,
      "54 plus 32 is 86.",
      "54 aur 32 milaakar 86 hote hain.",
    ),
    question(
      "Debug",
      "Which design prevents two temperature readings drifting apart?",
      "Dono temperature readings ko sync kaise rakhein?",
      "Two states|One state + conversion|Fixed props",
      1,
      "Derive the second reading from the first.",
      "Pehli reading se doosri nikaalo.",
    ),
  ],
  [
    question(
      "Concept",
      "When is the initial effect set up?",
      "Pehla effect kab chalta hai?",
      "After commit|During render|Before render",
      0,
      "Effects synchronize after commit.",
      "Effects commit ke baad sync karte hain.",
    ),
    question(
      "Concept",
      "What runs before a changed effect is replaced if registered?",
      "Effect badalne se pehle kya chalta hai agar diya ho?",
      "New setup|Cleanup|Click",
      1,
      "The old cleanup releases the previous resource.",
      "Purana cleanup pichhla resource chhodta hai.",
    ),
    question(
      "Predict",
      "Title starts at Count 3. With [], count changes to 4. Title?",
      "Title Count 3 hai. [] ke saath count 4 hua. Title?",
      "Count 4|Count 0|Count 3",
      2,
      "The empty list stays equal.",
      "Khaali list wahi hai.",
    ),
    question(
      "Predict",
      "One timer per setup, no cleanup. Mount, change delay once, unmount. Active timers?",
      "Har setup par ek timer, cleanup nahi. Mount, delay badlo, unmount. Kitne timer bache?",
      "2|1|0",
      0,
      "Neither of the two timers was cleared.",
      "Dono timers chalte rahe.",
    ),
    question(
      "Debug",
      "Which useEffect return value clears timer id on cleanup?",
      "Cleanup par timer id hatane ke liye kya return karein?",
      "clearInterval(id)|() => clearInterval(id)|id",
      1,
      "Return a function to run later.",
      "Baad mein chalne ke liye function return karo.",
    ),
  ],
];

export function scoreModule(index: number, answers: number[]) {
  const questions = assessments[index];
  if (
    !questions ||
    answers.length !== questions.length ||
    questions.some(
      (item, i) =>
        !Number.isInteger(answers[i]) ||
        item.options[answers[i]!] === undefined,
    )
  )
    throw Error("Incomplete assessment");
  return questions.filter((item, i) => answers[i] === item.correct).length;
}

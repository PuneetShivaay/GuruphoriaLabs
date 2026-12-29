import type { Language } from "../../../content";
import type { Value } from "../engine/model";

type Localized = Record<Language, string>;
export interface Example {
  id: string;
  name: Localized;
  source: string;
  expected: Value[][];
  required: boolean;
  why?: Localized;
}
export const basic = {
  id: "js-call-stack-basic-execution",
  minutes: 4,
  prerequisites: [],
  goal: {
    en: "Follow the top frame to see which function returns first.",
    "hi-Latn":
      "Sabse upar ka frame dekho. Kaunsa function pehle return karega?",
  },
  completion: "finish",
  examples: [
    {
      id: "greeting",
      name: { en: "Nested calls", "hi-Latn": "Nested calls" },
      required: true,
      expected: [["Hello, Asha!"]],
      source: `function greet(name) {
  return "Hello, " + name + "!";
}

function welcome() {
  const message = greet("Asha");
  console.log(message);
}

welcome();`,
    },
    {
      id: "price",
      name: { en: "Return values", "hi-Latn": "Return values" },
      required: false,
      expected: [[120]],
      source: `function double(price) {
  return price * 2;
}

function total(price) {
  return double(price) + 20;
}

console.log(total(50));`,
    },
  ] satisfies Example[],
} as const;

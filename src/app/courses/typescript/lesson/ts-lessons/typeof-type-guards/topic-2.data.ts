import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. What is left in the other branch`,
  level: `beginner`,
  paragraphs: [
    `A lot of the value sits in the branch you did not test for. Rule out one kind and you get the remainder for free, however long the union is. This works best when each check removes one member completely.`,
    `Negated checks behave the same way round. typeof x !== "string" in the condition narrows the true branch to everything except strings. Many people find it easier to write the exit first: if it is not what I need, leave.`,
    `The checker removes a member in the false branch only when every value of that member would have passed the test. With typeof and primitives that is always so, which is why typeof is the most dependable guard for both branches.`
  ],
  analogy: `Guess-the-card games work by elimination. After "it is not a face card" and "it is not red", you have not looked at the card once and still know a great deal.`,
  wrongCode: `function priceTag(price: number | string | undefined): string {
  if (typeof price !== "string") {
    return price.toFixed(2);
  }
  return price;
}`,
  compilerError: `index.ts(3,12): error TS18048: 'price' is possibly 'undefined'.`,
  code: `function priceTag(price: number | string | undefined): string {
  if (typeof price === "undefined") {
    return "ask at the counter";
  }
  if (typeof price !== "number") {
    return price.toUpperCase();
  }
  return price.toFixed(2);
}

console.log(priceTag(4));
console.log(priceTag("sold"));
console.log(priceTag(undefined));`,
  compilerResult: `No errors.`,
  output: `4.00
SOLD
ask at the counter`,
  note: `price === undefined does the same as the first check with less typing. The typeof form is only necessary for names that may not be declared at all, a case you will meet further down.`,
  mistakes: [
    `Assuming "not a string" means "a number". The wrong version forgot undefined, and unions grow over time.`,
    `Nesting five typeof checks when returning early would keep the function flat.`
  ],
  edgeCases: [
    `If you exhaust the union, the variable has type never. Any attempt to use it is then an error, which you can use on purpose to detect forgotten cases.`
  ],
  subsections: [
    {
      heading: `2.1 Literal members next to a wider type`,
      level: `beginner`,
      paragraphs: [
        `Many options accept a number or one special word: a width in pixels or "auto", a limit or "unlimited". The check for "number" splits such a union cleanly, and the leftover keeps its literal type, so comparing it with a word that is not allowed is caught.`,
        `It also works in reverse. Test for "string" and you get the literals only, not the general string type.`
      ],
      analogy: `The dial of a heater goes from 1 to 5 and has a snowflake position. If the pointer is on a digit you can do arithmetic with it. If not, there is only the snowflake.`,
      wrongCode: `type Limit = number | "unlimited" | "paused";

function perDay(limit: Limit): string {
  if (typeof limit === "number") {
    return \`\${limit} per day\`;
  }
  return limit === "unlimitd" ? "no cap" : "paused";
}`,
      compilerError: `index.ts(7,10): error TS2367: This comparison appears to be unintentional because the types '"unlimited" | "paused"' and '"unlimitd"' have no overlap.`,
      code: `type Limit = number | "unlimited" | "paused";

function perDay(limit: Limit): string {
  if (typeof limit === "number") {
    return \`\${Math.max(limit, 0)} per day\`;
  }
  return limit === "unlimited" ? "no cap" : "paused";
}

console.log(perDay(200));
console.log(perDay("unlimited"));
console.log(perDay("paused"));`,
      compilerResult: `No errors.`,
      output: `200 per day
no cap
paused`,
      note: `Prefer number | "auto" over number | string in your own types. The wider version accepts any misspelling.`
    },
    {
      heading: `2.2 Value or function that makes the value`,
      level: `intermediate`,
      paragraphs: [
        `A popular API shape accepts a value directly, or a function that calculates it when needed. typeof value === "function" tells the two apart, and in the true branch you can call it.`,
        `This only works when the plain value can never be a function itself. For a generic T the compiler has to allow for that possibility, so concrete types are easier to handle here.`
      ],
      analogy: `A bakery takes orders in two ways: you hand over a finished cake design, or you leave a phone number and they ring you on the day. The clerk looks at what you gave them before deciding whether to dial.`,
      wrongCode: `type Greeting = string | (() => string);

function printGreeting(greeting: Greeting): void {
  console.log(greeting().trim());
}`,
      compilerError: `index.ts(4,15): error TS2349: This expression is not callable.
  Not all constituents of type 'Greeting' are callable.
    Type 'string' has no call signatures.`,
      code: `type Greeting = string | (() => string);

function resolveGreeting(greeting: Greeting): string {
  return typeof greeting === "function" ? greeting() : greeting;
}

let visits = 0;
const counted = () => \`Visit number \${++visits}\`;

console.log(resolveGreeting("Welcome to the museum"));
console.log(resolveGreeting(counted));
console.log(resolveGreeting(counted));`,
      compilerResult: `No errors.`,
      output: `Welcome to the museum
Visit number 1
Visit number 2`,
      note: `Classes answer "function" too. If your union contains a class constructor next to a callback, typeof cannot separate them.`
    }
  ]
};

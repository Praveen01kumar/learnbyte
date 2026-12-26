import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Designing a signature people can read`,
  level: `beginner`,
  paragraphs: [
    `Callers read the first line of your function and rarely more. A good signature answers their questions there: what do you need, in what form, and what do I get? Types carry a surprising part of that, provided they say something. (a: string, b: string, c: boolean) compiles, and tells nobody anything.`,
    `Three habits help. Ask for the least you need, so a function that prints a title should accept anything with a title. Return one kind of thing, not a string on Mondays and null on Tuesdays unless null has a meaning. And keep the number of parameters low, since nobody remembers what the fifth one was.`
  ],
  analogy: `A vending machine with three labelled buttons gets used. One with twelve unlabelled switches needs a colleague standing next to it to explain.`,
  wrongCode: `interface Hike {
  title: string;
  km: number;
  guide: string;
}

function headline(hike: Hike): string {
  return hike.title.toUpperCase();
}

headline({ title: "Ridge walk" });`,
  compilerError: `index.ts(11,10): error TS2345: Argument of type '{ title: string; }' is not assignable to parameter of type 'Hike'.
  Type '{ title: string; }' is missing the following properties from type 'Hike': km, guide`,
  code: `function headline(item: { title: string }): string {
  return item.title.toUpperCase();
}

const hike = { title: "Ridge walk", km: 14, guide: "Petra" };
const film = { title: "The Long Ferry", minutes: 97 };

console.log(headline(hike));
console.log(headline(film));`,
  compilerResult: `No errors.`,
  output: `RIDGE WALK
THE LONG FERRY`,
  note: `Asking for less makes a function easier to test, too. You can call this one with a one-line object.`,
  mistakes: [
    `Passing a whole user object to a function that needs only an email address. Every test then has to build a whole user.`,
    `Changing an argument inside the function. A caller who passes a list does not expect to get it back sorted. Take a readonly array and return a new one.`
  ],
  edgeCases: [
    `Object parameters are checked for unknown properties only when you pass a literal directly. An object from a variable may carry extras.`
  ],
  subsections: [
    {
      heading: `2.1 Positions or names`,
      level: `beginner`,
      paragraphs: [
        `Two or three parameters with obviously different roles are fine as positions. As soon as neighbours share a type, callers can swap them and the compiler cannot help: a number is a number. One object parameter with named properties prevents that, and it makes the call readable without opening the function.`,
        `Destructure the object in the parameter list, and the body stays as short as before.`
      ],
      analogy: `"Two, four, six" shouted across a building site could be anything. "Two planks, four screws, six minutes" gets you what you want.`,
      wrongCode: `function fenceCost(lengthM: number, heightM: number, pricePerM2: number): number {
  return lengthM * heightM * pricePerM2;
}

const wanted = fenceCost(20, 1.5, 12);
const typed = fenceCost(20, 12, 1.5);
console.log(wanted === typed ? "same total, so nobody notices the swap" : "different");`,
      compilerError: `No compiler error. At runtime:
same total, so nobody notices the swap`,
      code: `interface FenceOrder {
  lengthM: number;
  heightM: number;
  pricePerM2: number;
}

function fenceQuote({ lengthM, heightM, pricePerM2 }: FenceOrder): string {
  const panels = Math.ceil(lengthM / 2);
  return \`\${panels} panels of \${heightM} m, \${lengthM * heightM * pricePerM2} EUR\`;
}

console.log(fenceQuote({ lengthM: 20, heightM: 1.5, pricePerM2: 12 }));`,
      compilerResult: `No errors.`,
      output: `10 panels of 1.5 m, 360 EUR`,
      note: `A lonely true in a call, like save(file, true), is a sign that you want a name there.`
    },
    {
      heading: `2.2 Saying that something can fail`,
      level: `intermediate`,
      paragraphs: [
        `A lookup may find nothing. Parsing may hit nonsense. How does the caller learn about it? Throwing an exception is invisible in a TypeScript signature, because there is no way to declare it. A return type that includes the failure is visible, and the compiler makes the caller deal with it.`,
        `Use undefined when "not there" is the whole story. Return an object with a reason when the caller needs to know more. Save exceptions for situations in which nobody nearby can do anything sensible.`
      ],
      analogy: `A pharmacist who says "we are out of it, try again on Friday" is more helpful than one who hands you an empty box and wishes you a good day.`,
      wrongCode: `function findLocker(code: string): number | undefined {
  const lockers = new Map([["K7", 12]]);
  return lockers.get(code);
}

const doubled = findLocker("K9") * 2;`,
      compilerError: `index.ts(6,17): error TS2532: Object is possibly 'undefined'.`,
      code: `type ParsedAmount = { ok: true; cents: number } | { ok: false; reason: string };

function parseAmount(text: string): ParsedAmount {
  const value = Number(text.replace(",", "."));
  if (text.trim() === "" || Number.isNaN(value)) {
    return { ok: false, reason: \`"\${text}" is not an amount\` };
  }
  return { ok: true, cents: Math.round(value * 100) };
}

for (const input of ["12,50", "soon"]) {
  const amount = parseAmount(input);
  console.log(amount.ok ? \`\${amount.cents} cents\` : amount.reason);
}`,
      compilerResult: `No errors.`,
      output: `1250 cents
"soon" is not an amount`,
      note: `In this file cents does not exist until you have checked ok. The compiler refuses to let you skip the question.`
    }
  ]
};

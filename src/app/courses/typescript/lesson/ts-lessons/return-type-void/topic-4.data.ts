import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Designing callbacks: void or something better`,
  level: `intermediate`,
  paragraphs: [
    `When you write a function which takes a callback, its return type is a message to users. void says: do what you like, I will not read your answer. Any other type says that the answer matters. Pick the one that is true.`,
    `Choose undefined or a wider union by mistake and you punish callers. () => undefined refuses the short push callback for no gain. any as a return type is worse, since your own code could then read the result unchecked. void is the lenient choice for callers and the strict one for you, and that is the combination you want.`,
    `If the callback can influence what happens next, void is wrong. A validator returns boolean. A handler that can stop the process returns "stop" or "continue". Do not promise to ignore something and then peek at it.`
  ],
  analogy: `Suggestion boxes come in two sorts. One has a lock and gets read on Fridays. The other has no bottom and stands above a bin. People should be told which one they are using.`,
  wrongCode: `function visitShelves(shelves: string[], visit: (shelf: string) => undefined): void {
  shelves.forEach((shelf) => visit(shelf));
}

const seen = new Set<string>();
visitShelves(["maps", "poetry"], (shelf) => seen.add(shelf));`,
  compilerError: `index.ts(6,45): error TS2322: Type 'Set<string>' is not assignable to type 'undefined'.`,
  code: `function visitShelves(shelves: string[], visit: (shelf: string) => void): void {
  shelves.forEach((shelf) => visit(shelf));
}

const seen = new Set<string>();
visitShelves(["maps", "poetry", "maps"], (shelf) => seen.add(shelf));
console.log([...seen].join(", "));`,
  compilerResult: `No errors.`,
  output: `maps, poetry`,
  note: `Built-in types follow this advice. forEach and addEventListener take callbacks for which the return type leaves callers free.`,
  mistakes: [
    `Typing a callback as Function. Neither the parameters nor the result are checked then.`,
    `Marking callback parameters as optional because some callers do not need them. A function with fewer parameters is accepted anyway.`
  ],
  edgeCases: [
    `A callback that returns void can still throw. Decide whether your function lets the error through or catches it, and say so in its documentation.`
  ],
  subsections: [
    {
      heading: `4.1 Letting the callback stop the loop`,
      level: `intermediate`,
      paragraphs: [
        `forEach cannot be interrupted, and returning false from its callback has no effect, though many people expect it from older libraries. TypeScript stays silent, because the callback's type is void and any result is acceptable.`,
        `If you need a way out, make it part of the type. A literal result is hard to return by accident.`
      ],
      analogy: `Waving at a tram driver from the pavement does not stop the tram. For that there is a button, and it says STOP.`,
      wrongCode: `const temperatures = [21, 24, 39, 22];

temperatures.forEach((value) => {
  if (value > 35) {
    console.log("alarm, stopping");
    return false;
  }
  console.log("ok", value);
  return true;
});`,
      compilerError: `No compiler error. At runtime:
ok 21
ok 24
alarm, stopping
ok 22`,
      code: `type Next = "continue" | "stop";

function eachUntil(values: number[], step: (value: number) => Next): void {
  for (const value of values) {
    if (step(value) === "stop") {
      return;
    }
  }
}

eachUntil([21, 24, 39, 22], (value) => {
  if (value > 35) {
    console.log("alarm, stopping");
    return "stop";
  }
  console.log("ok", value);
  return "continue";
});`,
      compilerResult: `No errors.`,
      output: `ok 21
ok 24
alarm, stopping`,
      note: `For simple cases for...of with break, or some and every, need no helper at all.`
    },
    {
      heading: `4.2 Callbacks that may return a cleanup`,
      level: `advanced`,
      paragraphs: [
        `Some functions accept a setup callback that may return another function, to be called on shutdown. The type is () => void | (() => void). You read the result here, so it is more than void. The union with void lets callers leave the cleanup out without writing return undefined.`,
        `There is a trap: a void result cannot be tested for truthiness on its own, but in this union you can check typeof result === "function", and that narrows properly.`
      ],
      analogy: `Renting a hall: some groups only bring themselves, others put up a stage and leave you the phone number of whoever will take it down. You need to handle both sorts.`,
      wrongCode: `type Setup = () => void | (() => void);

let opened = 0;
const stage: Setup = () => ++opened;`,
      compilerError: `index.ts(4,28): error TS2322: Type 'number' is not assignable to type 'void | (() => void)'.`,
      code: `type Setup = () => void | (() => void);

function openHall(setups: Setup[]): () => void {
  const cleanups: (() => void)[] = [];
  for (const setup of setups) {
    const result = setup();
    if (typeof result === "function") {
      cleanups.unshift(result);
    }
  }
  return () => cleanups.forEach((cleanup) => cleanup());
}

const closeHall = openHall([
  () => console.log("chairs out"),
  () => {
    console.log("stage up");
    return () => console.log("stage down");
  },
]);
closeHall();`,
      compilerResult: `No errors.`,
      output: `chairs out
stage up
stage down`,
      note: `The parentheses around the inner function type are required. TypeScript refuses a bare function type inside a union, because it would be unclear where that type ends.`
    }
  ]
};

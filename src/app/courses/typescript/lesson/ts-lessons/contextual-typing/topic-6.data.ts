import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Designing functions that give good context`,
  level: `advanced`,
  paragraphs: [
    `Contextual typing is an offer that the author of a function makes to its callers. With a parameter of type Function or (...args: any[]) => void there is nothing to offer. With an exact function type, users write short callbacks and get suggestions for free.`,
    `A map from names to payload types is a proven tool. The function takes a name as a type parameter K and derives the callback from it. The caller types a word, and the compiler looks up the matching payload.`,
    `Test your signature by writing the call as a user would, without a single annotation. Hover over the callback parameters. If any or unknown appears, improve the signature and not the call.`
  ],
  analogy: `A good host hands out name badges. The guests then talk to each other easily and nobody has to introduce himself at every table.`,
  wrongCode: `interface TramEvents {
  arrived: { stop: string };
  delayed: { stop: string; minutes: number };
}

function on<K extends keyof TramEvents>(name: K, handler: (event: TramEvents[K]) => void): void {
  console.log("listening to", name, handler.length);
}

on("arrived", (event) => console.log(event.minutes));`,
  compilerError: `index.ts(10,44): error TS2339: Property 'minutes' does not exist on type '{ stop: string; }'.`,
  code: `interface TramEvents {
  arrived: { stop: string };
  delayed: { stop: string; minutes: number };
}

type Handlers = { [K in keyof TramEvents]: ((event: TramEvents[K]) => void)[] };
const handlers: Handlers = { arrived: [], delayed: [] };

function on<K extends keyof TramEvents>(name: K, handler: (event: TramEvents[K]) => void): void {
  handlers[name].push(handler);
}

function emit<K extends keyof TramEvents>(name: K, event: TramEvents[K]): void {
  for (const handler of handlers[name]) handler(event);
}

on("delayed", (event) => console.log(\`\${event.stop}: +\${event.minutes} min\`));
on("arrived", ({ stop }) => console.log(\`now at \${stop}\`));
emit("delayed", { stop: "Opera", minutes: 4 });
emit("arrived", { stop: "Opera" });`,
  compilerResult: `No errors.`,
  output: `Opera: +4 min
now at Opera`,
  note: `The table TramEvents is the only place that needs maintenance. A new event is available in on and emit immediately.`,
  mistakes: [
    `Typing a callback parameter as Function. Callers get no help and you get no check.`,
    `Declaring optional callback parameters, as in (item: T, index?: number) => void, although you always pass them. It forces every caller to handle undefined.`
  ],
  edgeCases: [
    `A return type of void in a callback type means "I ignore the result". Callers may return something, so short arrow functions work without braces.`
  ],
  subsections: [
    {
      heading: `6.1 A void result accepts everything`,
      level: `intermediate`,
      paragraphs: [
        `If the expected return type is void, a contextually typed function may return a value. That is intended: collecting items with items.forEach((item) => target.push(item)) returns numbers that nobody looks at.`,
        `The tolerance ends with an explicit annotation on the function itself. If you write : void at your own arrow function, returning a value is an error. The lesson about void returns covers the details.`
      ],
      analogy: `The suggestion box takes any piece of paper. Whoever has signed that he will not write anything must not put in a letter.`,
      wrongCode: `const notes: string[] = [];

const remember = (text: string): void => {
  return notes.push(text);
};`,
      compilerError: `index.ts(4,3): error TS2322: Type 'number' is not assignable to type 'void'.`,
      code: `const notes: string[] = [];

type Sink = (text: string) => void;
const remember: Sink = (text) => notes.push(text);

["water ferns", "order pots"].forEach((text) => remember(text));
console.log(notes.length, notes[1]);`,
      compilerResult: `No errors.`,
      output: `2 order pots`,
      note: `If the result matters to you, do not write void. For callbacks that may be async, say void | Promise<void> and await it.`
    },
    {
      heading: `6.2 Built-in callbacks that pass more than you think`,
      level: `advanced`,
      paragraphs: [
        `A function passed by name gets everything the caller provides. The classic trap is ["10", "10", "10"].map(parseInt). The types match, since parseInt accepts a number as its second parameter, and map passes the index there.`,
        `The compiler cannot help, as each part is correct by itself. An arrow function that passes on just the first parameter makes the intention clear.`
      ],
      analogy: `You ask a neighbour to water the plants and give him the whole key ring. He now also has the key to the cellar, and he uses it.`,
      wrongCode: `const shelfLabels = ["10", "10", "10"];

console.log(shelfLabels.map(parseInt));`,
      compilerError: `No compiler error. At runtime:
[ 10, NaN, 2 ]`,
      code: `const shelfLabels = ["10", "10", "10"];

console.log(shelfLabels.map((label) => parseInt(label, 10)));
console.log(shelfLabels.map(Number));`,
      compilerResult: `No errors.`,
      output: `[ 10, 10, 10 ]
[ 10, 10, 10 ]`,
      note: `Passing a function by name is fine if it takes exactly one parameter. Check the signature of anything you did not write.`
    }
  ]
};

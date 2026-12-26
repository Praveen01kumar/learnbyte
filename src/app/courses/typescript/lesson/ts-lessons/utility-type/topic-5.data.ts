import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Utilities that read functions, classes and promises`,
  level: `intermediate`,
  paragraphs: [
    `Sometimes the type you need was never written down. A helper returns an object literal and TypeScript inferred its shape. A library exports a function but not the type of its options. The fourth family pulls such types out of something that already exists.`,
    `ReturnType gives the return type of a function type, Parameters gives its parameters as a tuple. For classes there are InstanceType and ConstructorParameters. Awaited, added in 4.5, tells you what you would get by awaiting a type. Two rarer ones, ThisParameterType and OmitThisParameter, deal with functions that declare a this parameter.`,
    `These work on types, and a function is a value. That is why you nearly always see typeof next to them: typeof buildInvoice turns the value into its type, and ReturnType then takes that apart.`
  ],
  analogy: `You find a key with no label. Instead of asking who made it, you look at the lock it opens. The lock tells you everything about the key's shape.`,
  wrongCode: `function createTimer(seconds: number) {
  return { seconds, startedBy: "user", running: false };
}

type Timer = ReturnType<createTimer>;`,
  compilerError: `index.ts(5,25): error TS2749: 'createTimer' refers to a value, but is being used as a type here. Did you mean 'typeof createTimer'?`,
  code: `function createTimer(seconds: number) {
  return { seconds, startedBy: "user", running: false };
}

type Timer = ReturnType<typeof createTimer>;

function start(timer: Timer): Timer {
  return { ...timer, running: true };
}

const egg = start(createTimer(240));
console.log(egg);`,
  compilerResult: `No errors. Timer is { seconds: number; startedBy: string; running: boolean; } without anyone having written it.`,
  output: `{ seconds: 240, startedBy: 'user', running: true }`,
  note: `This is convenient inside a file. For a function other teams depend on, write the return type out, so that an innocent refactor cannot change the public contract.`,
  mistakes: [
    `Forgetting typeof. The error TS2749 even suggests it.`,
    `Writing ReturnType<typeof load()>. You refer to the function, you do not call it.`
  ],
  edgeCases: [
    `For an overloaded function, ReturnType and Parameters only look at the last overload signature.`
  ],
  subsections: [
    {
      heading: `5.1 Parameters for wrappers`,
      level: `intermediate`,
      paragraphs: [
        `A wrapper that logs, retries or measures should accept the same arguments as the function it wraps. Copying the parameter list works until the wrapped function gets a new one. Parameters<typeof fn> gives you a tuple you can spread into a rest parameter, so both stay in step.`
      ],
      analogy: `An interpreter at a meeting does not decide what gets said. Whatever goes in on one side has to come out on the other, same number of sentences, same order.`,
      wrongCode: `function sendFax(number: string, pages: number): string {
  return \`\${pages} pages to \${number}\`;
}

function sendTwice(...args: Parameters<typeof sendFax>): string[] {
  return [sendFax(...args), sendFax(...args)];
}

sendTwice("555-0101");`,
      compilerError: `index.ts(9,1): error TS2554: Expected 2 arguments, but got 1.`,
      code: `function sendFax(number: string, pages: number): string {
  return \`\${pages} pages to \${number}\`;
}

const journal: Parameters<typeof sendFax>[] = [];

function sendLogged(...args: Parameters<typeof sendFax>): string {
  journal.push(args);
  return sendFax(...args);
}

console.log(sendLogged("555-0101", 3));
console.log(sendLogged("555-0199", 1));
console.log(journal);`,
      compilerResult: `No errors.`,
      output: `3 pages to 555-0101
1 pages to 555-0199
[ [ '555-0101', 3 ], [ '555-0199', 1 ] ]`,
      note: `The parameter names travel along too, so the editor still shows number and pages when you call sendLogged.`
    },
    {
      heading: `5.2 Stacking Awaited on ReturnType`,
      level: `advanced`,
      paragraphs: [
        `For an async function ReturnType yields a Promise, which is rarely what you wanted. Wrap it in Awaited and you get the value inside. Read such combinations from the inside out, exactly like nested function calls: take the type of the function, take what it returns, unwrap the promise.`
      ],
      analogy: `A parcel locker gives you a code, the code opens a door, and behind the door is the thing you ordered. You care about the thing, not the code.`,
      wrongCode: `async function fetchTide(port: string) {
  return { port, highMetres: 4.2 };
}

type Tide = ReturnType<typeof fetchTide>;
const manual: Tide = { port: "Brest", highMetres: 6.1 };`,
      compilerError: `index.ts(6,24): error TS2322: Type '{ port: string; highMetres: number; }' is not assignable to type 'Promise<{ port: string; highMetres: number; }>'.
  Object literal may only specify known properties, and 'port' does not exist in type 'Promise<{ port: string; highMetres: number; }>'.`,
      code: `async function fetchTide(port: string) {
  return { port, highMetres: port.length };
}

type Tide = Awaited<ReturnType<typeof fetchTide>>;

function highest(tides: Tide[]): Tide {
  return tides.reduce((a, b) => (b.highMetres > a.highMetres ? b : a));
}

const tides = await Promise.all([fetchTide("Brest"), fetchTide("Saint-Malo")]);
console.log(highest(tides));`,
      compilerResult: `No errors.`,
      output: `{ port: 'Saint-Malo', highMetres: 10 }`,
      note: `Three levels is about the limit for one line. Beyond that, name the steps in the middle.`
    }
  ]
};

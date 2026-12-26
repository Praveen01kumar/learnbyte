import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Awaited in generic async code`,
  level: `advanced`,
  paragraphs: [
    `As soon as a type parameter meets await, the compiler can no longer give you a simple answer. T might be a promise. So for a value of type T, await produces Awaited<T>, an open question that is settled when somebody calls the function with a real type.`,
    `That is why Awaited pops up in errors and tooltips in code where you never wrote it. A frequent case: you declare the return type as Promise<Awaited<T>> and return the value without awaiting it. The compiler refuses with TS2322, because a T is not known to be an unwrapped value.`,
    `Two clean designs avoid the trouble. Either put the promise in the parameter, so T means the finished value: function f<T>(job: () => Promise<T>): Promise<T>. Or accept whatever the callback returns and promise the awaited form: function f<T>(job: () => T): Promise<Awaited<T>>. Pick one per function and do not mix them.`
  ],
  analogy: `A removal firm accepts "whatever is in the room". Is it a chair or a crate with a chair in it? The contract can say "we deliver chairs, bring us crates of chairs", or "we deliver whatever is in it, unpacked". Both work. A contract that says neither ends in an argument.`,
  wrongCode: `async function logged<T>(value: T): Promise<Awaited<T>> {
  const finished: Awaited<T> = value;
  return finished;
}`,
  compilerError: `index.ts(2,9): error TS2322: Type 'T' is not assignable to type 'Awaited<T>'.`,
  code: `async function timed<T>(label: string, job: () => Promise<T>): Promise<T> {
  console.log(\`\${label} started\`);
  const result = await job();
  console.log(\`\${label} finished\`);
  return result;
}

const pages = await timed("scan", async () => 18);
console.log(pages + 1);`,
  compilerResult: `No errors. T is inferred as number, so pages is a number and the promise is mentioned once in the signature.`,
  output: `scan started
scan finished
19`,
  note: `Take the first design by default. The signature reads naturally, and T is what people expect it to be.`,
  mistakes: [
    `Annotating a generic async function as Promise<T> while T itself may be a promise. The type then claims Promise<Promise<number>> for something that yields a number.`,
    `Silencing an Awaited<T> error with as T. Restructure the signature, the error is telling you something true.`
  ],
  edgeCases: [
    `If you leave the return type of async function relay<T>(value: T) to inference, you get Promise<T>, also when T is a promise. Await the call and the type is right again, since Awaited collapses the layers.`
  ],
  subsections: [
    {
      heading: `5.1 Callbacks that may be sync or async`,
      level: `advanced`,
      paragraphs: [
        `Hooks, validators and event handlers are nicer to use when the author may write a normal function or an async one. Type the callback as returning T | Promise<T> and always await the result. Awaiting a plain value costs almost nothing and saves you a test.`
      ],
      analogy: `"Bring the document, or tell us when it will arrive." The office handles both, and the visitor picks whichever is easier.`,
      wrongCode: `async function check(rule: () => Promise<boolean>): Promise<string> {
  return (await rule()) ? "ok" : "rejected";
}

await check(() => 3 > 2);`,
      compilerError: `index.ts(5,19): error TS2322: Type 'boolean' is not assignable to type 'Promise<boolean>'.`,
      code: `type MaybePromise<T> = T | Promise<T>;

interface Rule {
  name: string;
  passes: (password: string) => MaybePromise<boolean>;
}

const rules: Rule[] = [
  { name: "length", passes: (password) => password.length >= 8 },
  { name: "not leaked", passes: async (password) => password !== "sunshine" },
];

async function failures(password: string): Promise<string[]> {
  const failed: string[] = [];
  for (const rule of rules) {
    if (!(await rule.passes(password))) failed.push(rule.name);
  }
  return failed;
}

console.log(await failures("sunshine"));
console.log(await failures("tea"));`,
      compilerResult: `No errors.`,
      output: `[ 'not leaked' ]
[ 'length' ]`,
      note: `Forgetting the await inside the if is dangerous here, because a promise is always truthy. For if (promise) on a pure Promise<boolean> the compiler reports TS2801. For the mixed type, and for the negated form !promise, version 5.0 stays silent.`
    },
    {
      heading: `5.2 Awaiting every property of an object`,
      level: `advanced`,
      paragraphs: [
        `Promise.all works with positions. With five or more requests names are nicer. A mapped type that applies Awaited to each property describes "the same object, with all promises finished", and a function of a few lines does the work at runtime.`,
        `The mapped type is precise. The function body needs one assertion, because Object.fromEntries forgets which key belongs to which value.`
      ],
      analogy: `On moving day each box has a room name on it. Everything gets unpacked in its own room, and at the end the kitchen things are in the kitchen without anybody having counted positions.`,
      wrongCode: `type Settled<T> = { [K in keyof T]: Awaited<T[K]> };

const requests = { temperature: Promise.resolve(21), city: "Graz" };
const done: Settled<typeof requests> = { temperature: requests.temperature, city: "Graz" };`,
      compilerError: `index.ts(4,42): error TS2322: Type 'Promise<number>' is not assignable to type 'number'.`,
      code: `type Settled<T> = { [K in keyof T]: Awaited<T[K]> };

async function allProps<T extends Record<string, unknown>>(tasks: T): Promise<Settled<T>> {
  const entries = await Promise.all(
    Object.entries(tasks).map(async ([key, task]) => [key, await task] as const),
  );
  return Object.fromEntries(entries) as Settled<T>;
}

const weather = await allProps({
  temperature: Promise.resolve(21),
  wind: Promise.resolve("north"),
  city: "Graz",
});

console.log(weather);
console.log(weather.temperature.toFixed(1), weather.wind.toUpperCase());`,
      compilerResult: `No errors.`,
      output: `{ temperature: 21, wind: 'north', city: 'Graz' }
21.0 NORTH`,
      note: `The constraint uses unknown because the values may be anything. T still remembers the exact type of each property.`
    }
  ]
};

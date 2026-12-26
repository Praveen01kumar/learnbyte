import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Async functions and other wrappers`,
  level: `intermediate`,
  paragraphs: [
    `An async function returns a promise, so ReturnType gives you Promise<Something>. That is correct and usually not what you want. The data is inside. Awaited, built in since 4.5, unwraps it: Awaited<ReturnType<typeof loadProfile>>.`,
    `You will write this combination often when you work with data loaders. It lets the function that talks to the server decide about the shape, and lets the rest of the code use that shape by name.`,
    `Remember where the shape comes from, though. If the loader returns await response.json(), the type is any, and ReturnType passes that any on. Deriving a type does not create safety that was not there. The loader needs an annotation or a validation step.`
  ],
  analogy: `The courier hands you a parcel. If you want to know how the vase looks on the shelf, you have to unpack it first, and measuring the cardboard box will not help.`,
  wrongCode: `async function loadTrail(id: number) {
  return { id, name: "Ridge Path", km: 11.4 };
}

function label(trail: ReturnType<typeof loadTrail>): string {
  return \`\${trail.name}, \${trail.km} km\`;
}`,
  compilerError: `index.ts(6,19): error TS2339: Property 'name' does not exist on type 'Promise<{ id: number; name: string; km: number; }>'.
index.ts(6,34): error TS2339: Property 'km' does not exist on type 'Promise<{ id: number; name: string; km: number; }>'.`,
  code: `async function loadTrail(id: number) {
  return { id, name: "Ridge Path", km: 11.4 };
}

type Trail = Awaited<ReturnType<typeof loadTrail>>;

function label(trail: Trail): string {
  return \`\${trail.name}, \${trail.km} km\`;
}

const trail = await loadTrail(7);
console.log(label(trail));
console.log(label({ id: 8, name: "Lake Loop", km: 5 }));`,
  compilerResult: `No errors.`,
  output: `Ridge Path, 11.4 km
Lake Loop, 5 km`,
  note: `Read nested helpers from the inside: typeof the function, then its return type, then what the promise resolves to.`,
  mistakes: [
    `Forgetting Awaited and seeing errors about missing properties on type Promise. The missing word is in the type itself, so read the message to its end.`,
    `Believing the derived type validates the response. It repeats what the function claims.`
  ],
  edgeCases: [
    `Awaited unwraps nested promises completely, as await does at runtime, so there is no need to apply it twice.`
  ],
  subsections: [
    {
      heading: `3.1 An alias for the whole combination`,
      level: `intermediate`,
      paragraphs: [
        `When you write Awaited<ReturnType<typeof ...>> for the third time, define a small helper type. Constrain it to functions so that mistakes are reported where the alias is used. The parameter list in the constraint needs any or never[], since you want to accept functions with every kind of parameter.`,
        `never[] is the stricter spelling. It means: I will not call this function, so its parameters do not concern me. Any function type is assignable to it.`
      ],
      analogy: `If you say "the document inside the envelope inside the red folder" five times a day, you soon call it "the contract".`,
      wrongCode: `type Loaded<F extends (...args: never[]) => Promise<unknown>> = Awaited<ReturnType<F>>;

const cachedSize = () => 2048;
type Size = Loaded<typeof cachedSize>;`,
      compilerError: `index.ts(4,20): error TS2344: Type '() => number' does not satisfy the constraint '(...args: never[]) => Promise<unknown>'.
  Type 'number' is not assignable to type 'Promise<unknown>'.`,
      code: `type Loaded<F extends (...args: never[]) => Promise<unknown>> = Awaited<ReturnType<F>>;

const loadEpisodes = async (show: string, limit: number) =>
  Array.from({ length: limit }, (_, index) => ({ show, number: index + 1 }));

type Episode = Loaded<typeof loadEpisodes>[number];

const describe = (episode: Episode): string => \`\${episode.show} #\${episode.number}\`;
const episodes = await loadEpisodes("Night Kitchen", 2);
console.log(episodes.map(describe).join(" | "));`,
      compilerResult: `No errors.`,
      output: `Night Kitchen #1 | Night Kitchen #2`,
      note: `The index [number] at the end takes the element type out of the array. Loaders for lists nearly always need it.`
    },
    {
      heading: `3.2 Generators, tuples and curried functions`,
      level: `intermediate`,
      paragraphs: [
        `Other wrappers follow the same idea of peeling one layer at a time. A generator function returns Generator<Yielded, Returned, Next>. A hook-like function returns a tuple, from which you take one position by index. A curried function returns another function, and applying ReturnType twice gets you to the final value.`,
        `Do not nest too many layers in one line. Name the middle step and the next reader will thank you.`
      ],
      analogy: `An onion, a letter in a folder, a set of nested dolls: you open the outermost first. Trying to reach the innermost straight away ends in a mess.`,
      wrongCode: `function useCounter(start: number) {
  let value = start;
  return [() => value, (step: number) => { value += step; }] as const;
}

type Increase = ReturnType<typeof useCounter>[1];
const increase: Increase = (step: string) => console.log(step);`,
      compilerError: `index.ts(7,7): error TS2322: Type '(step: string) => void' is not assignable to type '(step: number) => void'.
  Types of parameters 'step' and 'step' are incompatible.
    Type 'number' is not assignable to type 'string'.`,
      code: `function useCounter(start: number) {
  let value = start;
  return [() => value, (step: number) => { value += step; }] as const;
}

type ReadCounter = ReturnType<typeof useCounter>[0];
type CounterValue = ReturnType<ReadCounter>;

const report = (read: ReadCounter): string => {
  const value: CounterValue = read();
  return \`laps: \${value}\`;
};

const [laps, addLaps] = useCounter(3);
addLaps(4);
console.log(report(laps));`,
      compilerResult: `No errors.`,
      output: `laps: 7`,
      note: `as const in the return statement makes the result a tuple. Without it you would get an array whose elements are a union of both functions, and index [0] could be either.`
    }
  ]
};

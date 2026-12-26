import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Stop two: generics with rules attached`,
  level: `intermediate`,
  paragraphs: [
    `You already know generics as placeholders: Page<T> is a page of something. The advanced part is controlling the placeholder, and there are three controls. A constraint says what T must have. A default says what T is when nobody chooses. An explicit type argument lets the caller choose.`,
    `Inside a generic body the checker does not know the final type, so it works with the constraint as a stand-in: any property the constraint promises is readable, everything else is refused. At the call site the compiler first infers T from the arguments and then tests the result against the constraint. That order explains why constraint errors point at your argument rather than at the function.`,
    `Generic Constraints is the lesson to read when you design such functions. Generic Object Types does the same for data wrappers.`
  ],
  analogy: `A moving company quotes for "any item that has a weight and fits through the door". The crew never needs to know whether it is a sofa or a harp. Those two facts are enough to do the job.`,
  wrongCode: `function heaviest<T>(items: T[]): T | undefined {
  return [...items].sort((a, b) => b.kilos - a.kilos)[0];
}`,
  compilerError: `index.ts(2,38): error TS2339: Property 'kilos' does not exist on type 'T'.
index.ts(2,48): error TS2339: Property 'kilos' does not exist on type 'T'.`,
  code: `interface Weighed {
  kilos: number;
}

function heaviest<T extends Weighed>(items: T[]): T | undefined {
  return [...items].sort((a, b) => b.kilos - a.kilos)[0];
}

const cargo = [
  { kilos: 310, crate: "pump" },
  { kilos: 1250, crate: "generator" },
];

const top = heaviest(cargo);
console.log(top?.crate, top?.kilos);`,
  compilerResult: `No errors. top keeps the crate property, because T was inferred as the full element type and not reduced to Weighed.`,
  output: `generator 1250`,
  note: `If a parameter typed as plain Weighed[] would do and you never return the item, skip the generic. T is worth having when it appears at least twice.`,
  mistakes: [
    `Constraining T and then returning a brand new object as T. The caller may have asked for a type with more members than the one you built.`,
    `Adding type parameters that appear only once in a signature. They look advanced and connect nothing.`
  ],
  edgeCases: [
    `Constraints are erased with everything else. They cost compile time, and very deep recursive ones can slow the editor down, but the running program never sees them.`
  ],
  subsections: [
    {
      heading: `2.1 A default for the usual case`,
      level: `intermediate`,
      paragraphs: [
        `A type parameter can have a default, written with an equals sign like a default argument. Whoever uses the type may leave it out. This suits wrappers where one form dominates and a few places need something special. How defaults mix with inference in function calls is the subject of Generic Parameter Defaults.`
      ],
      analogy: `Order "a pizza" at the corner place and you get a margherita. You can name another one, but the regulars rarely bother.`,
      wrongCode: `interface Envelope<Body, Meta = { source: string }> {
  body: Body;
  meta: Meta;
}

const reading: Envelope<number> = { body: 21.5, meta: { sensor: 4 } };`,
      compilerError: `index.ts(6,57): error TS2322: Type '{ sensor: number; }' is not assignable to type '{ source: string; }'.
  Object literal may only specify known properties, and 'sensor' does not exist in type '{ source: string; }'.`,
      code: `interface Envelope<Body, Meta = { source: string }> {
  body: Body;
  meta: Meta;
}

const plain: Envelope<number> = { body: 21.5, meta: { source: "attic" } };
const custom: Envelope<number, { sensor: number }> = { body: 19, meta: { sensor: 4 } };

console.log(plain.body, plain.meta.source);
console.log(custom.body, custom.meta.sensor);`,
      compilerResult: `No errors.`,
      output: `21.5 attic
19 4`,
      note: `Parameters with defaults must come after those without, exactly like optional function parameters.`
    },
    {
      heading: `2.2 Naming the type argument at the call`,
      level: `advanced`,
      paragraphs: [
        `Inference reads arguments. When nothing in the call mentions T, there is nothing to read, and T falls back to unknown. The classic victim is a collection that starts empty.`,
        `You then name the type in angle brackets. One rule surprises people: for a given call you write all the required type arguments or none of them, because TypeScript has no "infer the rest" marker. Specifying Type Arguments shows the workarounds.`
      ],
      analogy: `Asking a warehouse to reserve "an empty shelf" leaves them guessing about its size. Say what will go on it and they reserve the right one.`,
      wrongCode: `function createQueue<T>() {
  const waiting: T[] = [];
  return {
    push: (item: T) => waiting.push(item),
    next: () => waiting.shift(),
  };
}

const tickets = createQueue();
tickets.push(17);
const upNext: number | undefined = tickets.next();`,
      compilerError: `index.ts(11,7): error TS2322: Type 'unknown' is not assignable to type 'number | undefined'.`,
      code: `function createQueue<T>() {
  const waiting: T[] = [];
  return {
    push: (item: T) => waiting.push(item),
    next: () => waiting.shift(),
  };
}

const tickets = createQueue<number>();
tickets.push(17);
tickets.push(18);

const upNext: number | undefined = tickets.next();
console.log("now serving", upNext);`,
      compilerResult: `No errors.`,
      output: `now serving 17`,
      note: `The wrong version fails late, at the line that reads the value. When an unexpected unknown shows up, look back at where the generic was created.`
    }
  ]
};

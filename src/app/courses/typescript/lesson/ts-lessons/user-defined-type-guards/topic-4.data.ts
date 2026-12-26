import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Composing guards from small ones`,
  level: `advanced`,
  paragraphs: [
    `A guard for a large object can grow into thirty lines of && that nobody wants to read. Guards are functions, though, and functions can be passed to other functions. Write guards for the simple kinds once, then write functions that take a guard and return a bigger guard.`,
    `The type that makes this work is a generic alias: Guard<T> is a function from unknown to value is T. A function arrayOf takes a Guard<T> and returns a Guard<T[]>. The types follow automatically, and there is no place in which you could claim something different from what is checked.`,
    `This is the central idea of the popular validation libraries. Building a small version yourself is worth an hour, because afterwards their documentation makes sense.`
  ],
  analogy: `A kitchen does not have a separate gauge for each dish. It has a scale, a thermometer and a clock, and every recipe is a combination of those three.`,
  wrongCode: `type Guard<T> = (value: unknown) => value is T;

const isText: Guard<string> = (value): value is string => typeof value === "string";

function arrayOf<T>(guard: Guard<T>): Guard<T[]> {
  return (value) => Array.isArray(value) && value.every(guard);
}`,
  compilerError: `index.ts(6,3): error TS2322: Type '(value: unknown) => boolean' is not assignable to type 'Guard<T[]>'.
  Signature '(value: unknown): boolean' must be a type predicate.`,
  code: `type Guard<T> = (value: unknown) => value is T;

const isText: Guard<string> = (value): value is string => typeof value === "string";
const isCount: Guard<number> = (value): value is number => Number.isInteger(value);

function arrayOf<T>(guard: Guard<T>): Guard<T[]> {
  return (value): value is T[] => Array.isArray(value) && value.every(guard);
}
function either<A, B>(first: Guard<A>, second: Guard<B>): Guard<A | B> {
  return (value): value is A | B => first(value) || second(value);
}

const isLabels = arrayOf(either(isText, isCount));
const input: unknown = JSON.parse('["shelf", 3, "box"]');

console.log(isLabels(input) ? input.map((label) => String(label).length) : "invalid");
console.log(isLabels(["shelf", 2.5]), arrayOf(isText)([]));`,
  compilerResult: `No errors.`,
  output: `[ 5, 1, 3 ]
false true`,
  note: `The wrong version fails because an arrow function without a written predicate returns a plain boolean in TypeScript 5.0. Repeat value is ... on the inner function.`,
  mistakes: [
    `Writing the interface and the guard separately and changing only one of them later.`,
    `Throwing inside a guard. Combinators such as either rely on false to try the next option.`
  ],
  edgeCases: [
    `A guard checks every element of a list. For very large documents, validate once at the boundary and not again in each function.`
  ],
  subsections: [
    {
      heading: `4.1 A guard for objects`,
      level: `advanced`,
      paragraphs: [
        `The missing piece is a function for objects. It receives a record that has a guard for each property and returns a guard for the whole object. A mapped type reads the T out of each Guard<T> and assembles the object type.`,
        `The implementation needs one assertion, to read an arbitrary key from an object. It sits in a single tested helper, so none of the callers has to use one.`
      ],
      analogy: `An inspection form for flats has one line per room, and each line refers to its own checklist. The flat passes when all the lines are ticked.`,
      wrongCode: `type Guard<T> = (value: unknown) => value is T;
declare function objectOf<S extends Record<string, Guard<unknown>>>(
  shape: S
): Guard<{ [K in keyof S]: S[K] extends Guard<infer T> ? T : never }>;
declare const isText: Guard<string>;
declare const parsed: unknown;

const isSeedling = objectOf({ species: isText });
if (isSeedling(parsed)) {
  console.log(parsed.height);
}`,
      compilerError: `index.ts(10,22): error TS2339: Property 'height' does not exist on type '{ species: string; }'.`,
      code: `type Guard<T> = (value: unknown) => value is T;
type Shape = Record<string, Guard<unknown>>;
type FromShape<S extends Shape> = { [K in keyof S]: S[K] extends Guard<infer T> ? T : never };

const isText: Guard<string> = (value): value is string => typeof value === "string";
const isNumber: Guard<number> = (value): value is number => typeof value === "number";

function objectOf<S extends Shape>(shape: S): Guard<FromShape<S>> {
  return (value): value is FromShape<S> => {
    if (typeof value !== "object" || value === null) return false;
    const record = value as Record<string, unknown>;
    return Object.entries(shape).every(([key, guard]) => guard(record[key]));
  };
}

const isSeedling = objectOf({ species: isText, size: objectOf({ height: isNumber }) });
const seedling: unknown = { species: "beech", size: { height: 14 } };

console.log(isSeedling(seedling) ? \`\${seedling.species} \${seedling.size.height} cm\` : "invalid");
console.log(isSeedling({ species: "oak", size: {} }));`,
      compilerResult: `No errors.`,
      output: `beech 14 cm
false`,
      note: `Additional properties are ignored, which matches how TypeScript treats them. Reject them explicitly if unknown keys are a problem for you.`
    },
    {
      heading: `4.2 Getting the type out of the guard`,
      level: `advanced`,
      paragraphs: [
        `Once a guard describes a shape completely, writing the interface by hand means saying the same thing twice. A conditional type with infer can read the type from the guard, so that there is one source of truth and no drift.`,
        `Which direction you choose is a matter of taste. If the type exists already, annotate the guard with Guard<Booking>, and the compiler reports a missing property. If not, derive it.`
      ],
      analogy: `Either you draw the plan and build the shed to match, or you measure the finished shed and draw the plan from that. Drawing both from memory gives you a shed and a plan of some other shed.`,
      wrongCode: `type Guard<T> = (value: unknown) => value is T;

interface Permit {
  holder: string;
  zone: number;
}

const isPermit: Guard<Permit> = (value): value is { holder: string } =>
  typeof value === "object" && value !== null && "holder" in value && typeof value.holder === "string";`,
      compilerError: `index.ts(8,7): error TS2322: Type '(value: unknown) => value is { holder: string; }' is not assignable to type 'Guard<Permit>'.
  Type predicate 'value is { holder: string; }' is not assignable to 'value is Permit'.
    Property 'zone' is missing in type '{ holder: string; }' but required in type 'Permit'.`,
      code: `type Guarded<G> = G extends (value: unknown) => value is infer T ? T : never;

function isPermit(value: unknown): value is { holder: string; zone: 1 | 2 | 3 } {
  return (
    typeof value === "object" && value !== null &&
    "holder" in value && typeof value.holder === "string" &&
    "zone" in value && (value.zone === 1 || value.zone === 2 || value.zone === 3)
  );
}

type Permit = Guarded<typeof isPermit>;

const permit: Permit = { holder: "S. Aalto", zone: 2 };
console.log(isPermit(permit), isPermit({ ...permit, zone: 9 }));`,
      compilerResult: `No errors.`,
      output: `true false`,
      note: `Hover over Permit in the editor. If the derived type is not what you expected, the guard is not checking what you expected either.`
    }
  ]
};

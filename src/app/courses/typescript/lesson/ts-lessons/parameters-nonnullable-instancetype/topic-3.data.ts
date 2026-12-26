import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. NonNullable: a type without null and undefined`,
  level: `beginner`,
  paragraphs: [
    `NonNullable<T> removes null and undefined from a union and leaves the rest. You will use it when a type you did not write allows a missing value, but the value in your hands has been checked already.`,
    `Since TypeScript 4.8 it is defined as T & {}. The empty object type stands for "anything except null and undefined", so the intersection throws out just these two. Falsy values such as 0, the empty string and false are not affected. They are values.`,
    `Keep in mind that it is a type and does no checking. Writing NonNullable next to a value is a claim, and strictNullChecks will hold you to it: the compiler wants to see a test before it accepts a possibly missing value in that place.`
  ],
  analogy: `A sieve with holes of one size lets sand through and keeps the pebbles. It does not judge whether the pebbles are pretty.`,
  wrongCode: `interface SurveyReply {
  age: number | null;
  comment?: string;
}

const reply: SurveyReply = JSON.parse('{"age":null}');
const age: NonNullable<SurveyReply["age"]> = reply.age;`,
  compilerError: `index.ts(7,7): error TS2322: Type 'number | null' is not assignable to type 'number'.
  Type 'null' is not assignable to type 'number'.`,
  code: `interface SurveyReply {
  age: number | null;
  comment?: string;
}

type Age = NonNullable<SurveyReply["age"]>;

const replies: SurveyReply[] = [{ age: 0 }, { age: null, comment: "rather not say" }, { age: 41 }];
const ages: Age[] = [];

for (const { age } of replies) {
  if (age !== null) {
    ages.push(age);
  }
}

console.log(ages, replies.length - ages.length, "without an answer");`,
  compilerResult: `No errors.`,
  output: `[ 0, 41 ] 1 without an answer`,
  note: `The test is age !== null and not just age. A plain truthiness test would have dropped the zero.`,
  mistakes: [
    `Reading NonNullable as "not falsy". 0 and "" remain part of the type.`,
    `Using it as an assertion, in the form value as NonNullable<...>. That is the exclamation mark in a longer coat, with the same risk.`
  ],
  edgeCases: [
    `NonNullable<unknown> is {}, and NonNullable<null> is never. any stays any, as with nearly every helper.`
  ],
  subsections: [
    {
      heading: `3.1 It works on the outside only`,
      level: `intermediate`,
      paragraphs: [
        `The helper looks at the type you give it and not into it. An array whose elements may be null is itself not null, so nothing changes. The same is true for an object with nullable properties.`,
        `To reach further in, you aim more precisely. For arrays, take the element type first and wrap that. For objects, map over the properties. Whether you also want to remove the question mark is a separate decision: -? does that, while NonNullable in the value position leaves an optional property optional.`
      ],
      analogy: `You can shake the snow off your coat at the door. The snow in your boots stays where it is until you take the boots off.`,
      wrongCode: `type Lap = number | null;
type CleanLaps = NonNullable<Lap[]>;

const laps: CleanLaps = [61.2, null, 60.8];
const best: number = laps[0];`,
      compilerError: `index.ts(5,7): error TS2322: Type 'Lap' is not assignable to type 'number'.
  Type 'null' is not assignable to type 'number'.`,
      code: `type Lap = number | null;
type Complete<T> = { [Key in keyof T]-?: NonNullable<T[Key]> };

interface Swimmer {
  name: string;
  club?: string | null;
  best: Lap;
}

const laps: Lap[] = [61.2, null, 60.8];
const clean: NonNullable<Lap>[] = laps.flatMap((lap) => (lap === null ? [] : [lap]));

const entry: Complete<Swimmer> = { name: "Ada", club: "Otters", best: Math.min(...clean) };
console.log(clean, \`\${entry.name} (\${entry.club.toUpperCase()}) \${entry.best}\`);`,
      compilerResult: `No errors.`,
      output: `[ 61.2, 60.8 ] Ada (OTTERS) 60.8`,
      note: `filter with an ordinary comparison does not change the element type in TypeScript 5.0. flatMap does it without a predicate function, as shown here.`
    },
    {
      heading: `3.2 In generic functions`,
      level: `intermediate`,
      paragraphs: [
        `Inside a generic function you do not know whether T contains null. NonNullable<T> lets you promise in the signature that the result will not. After a comparison with null, the compiler narrows a value of type T accordingly, and the return statement compiles without an assertion. This works since 4.8. Before that, you needed one.`,
        `The loose comparison with null, == or !=, is the shortest test for both cases. If you test only for undefined, null is still possible, and the compiler objects to exactly that.`
      ],
      analogy: `The ticket inspector does not care who you are or where you are going. He looks for one thing, and behind him in the train everybody has a ticket.`,
      wrongCode: `function firstPresent<T>(candidates: T[]): NonNullable<T> {
  for (const candidate of candidates) {
    if (candidate !== undefined) return candidate;
  }
  throw new Error(\`none of \${candidates.length} candidates is present\`);
}`,
      compilerError: `index.ts(3,34): error TS2322: Type 'T & ({} | null)' is not assignable to type 'NonNullable<T>'.
  Type 'T & null' is not assignable to type 'NonNullable<T>'.
    Type 'T & null' is not assignable to type '{}'.`,
      code: `function firstPresent<T>(candidates: T[]): NonNullable<T> {
  for (const candidate of candidates) {
    if (candidate != null) return candidate;
  }
  throw new Error(\`none of \${candidates.length} candidates is present\`);
}

const measured: number | null = null;
const estimated: number | undefined = 0;

const snowDepth: number = firstPresent([measured, estimated, 35]);
console.log("snow depth in cm:", snowDepth);

try {
  firstPresent([null, undefined]);
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `snow depth in cm: 0
none of 2 candidates is present`,
      note: `The zero survives, because the test asks for presence and not for truth. And if nothing is present, the function fails at once and does not hand an undefined to its caller.`
    },
    {
      heading: `3.3 Optional callbacks need it first`,
      level: `intermediate`,
      paragraphs: [
        `Here two helpers of this lesson meet. A settings interface often has optional functions, such as onDone?. The type of that property is a function or undefined, and Parameters refuses it with TS2344, because undefined is not a function.`,
        `Take undefined off first, then read the parameters. From the inside out: the property, without undefined, its arguments. The same order applies to ReturnType.`
      ],
      analogy: `You cannot read the recipe while the lid of the box is on. Lid first, recipe second.`,
      wrongCode: `interface OvenSettings {
  degrees: number;
  onReady?: (dish: string, minutes: number) => void;
}

type ReadyArgs = Parameters<OvenSettings["onReady"]>;`,
      compilerError: `index.ts(6,29): error TS2344: Type '((dish: string, minutes: number) => void) | undefined' does not satisfy the constraint '(...args: any) => any'.
  Type 'undefined' is not assignable to type '(...args: any) => any'.`,
      code: `interface OvenSettings {
  degrees: number;
  onReady?: (dish: string, minutes: number) => void;
}

type ReadyArgs = Parameters<NonNullable<OvenSettings["onReady"]>>;

function bake(settings: OvenSettings, ...result: ReadyArgs): string {
  settings.onReady?.(...result);
  return settings.onReady ? "reported" : "silent";
}

const loud: OvenSettings = { degrees: 220, onReady: (dish, minutes) => console.log(\`\${dish} after \${minutes} min\`) };
console.log(bake(loud, "focaccia", 18));
console.log(bake({ degrees: 180 }, "meringue", 90));`,
      compilerResult: `No errors.`,
      output: `focaccia after 18 min
reported
silent`,
      note: `If you need the callback type in several places, give it a name in the original file. An alias ReadyHandler is shorter than any combination of helpers.`
    }
  ]
};

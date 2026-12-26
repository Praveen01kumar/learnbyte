import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. never, any, boolean and unknown as input`,
  level: `advanced`,
  paragraphs: [
    `Four inputs make conditional types behave in ways that look like bugs until you know the reason. They matter as soon as you publish a helper, because somebody will pass them, usually by accident.`,
    `boolean is stored as the union true | false, so it distributes and the condition runs twice. never is the empty union, so distribution has zero members to visit and the result is never, whatever your branches say. any is not checked at all: the compiler returns the union of both branches. unknown is ordinary, it simply is not assignable to much and tends to end in the false branch.`
  ],
  analogy: `Ask "how many of you want coffee?" in an empty room. The answer is not "no". There is no answer, because nobody was asked.`,
  wrongCode: `type Toggle<T> = T extends boolean ? T[] : never;

const history: Toggle<boolean> = [true, false];`,
  compilerError: `index.ts(3,7): error TS2322: Type 'boolean[]' is not assignable to type 'false[] | true[]'.
  Type 'boolean[]' is not assignable to type 'false[]'.
    Type 'boolean' is not assignable to type 'false'.`,
  code: `type Toggle<T> = T extends boolean ? T[] : never;
type ToggleLog<T> = [T] extends [boolean] ? T[] : never;

const alwaysOn: Toggle<boolean> = [true, true];
const history: ToggleLog<boolean> = [true, false, true];

console.log(alwaysOn.length, history.filter((on) => on).length);`,
  compilerResult: `No errors. Toggle<boolean> is true[] | false[], which is why the mixed list was refused.`,
  output: `2 2`,
  note: `When a helper takes "some primitive", test it with boolean first. It is the union people forget they are using.`,
  mistakes: [
    `Writing T extends never ? ... with a naked T to detect never. It distributes over nothing and returns never instead of your true branch.`,
    `Assuming any takes the true branch because it is assignable to everything. You get both.`
  ],
  edgeCases: [
    `Checking against any or unknown on the right side always succeeds for a normal type, so T extends unknown ? ... : ... is an idiom to force distribution, not a real question.`
  ],
  subsections: [
    {
      heading: `5.1 Detect never correctly`,
      level: `advanced`,
      paragraphs: [
        `To find out whether a type is never, stop the distribution: [T] extends [never]. Only never itself is assignable to never, so the answer is exact.`,
        `You need this for helpers that compute a set and then react to an empty one, for example "no unhandled cases left" or "this message has no parameters".`
      ],
      analogy: `To see whether the mailbox is empty you look into the box. You do not interview each letter.`,
      wrongCode: `type Remaining<T> = T extends never ? "done" : "work left";

const status: Remaining<never> = "done";`,
      compilerError: `index.ts(3,7): error TS2322: Type 'string' is not assignable to type 'never'.`,
      code: `type Remaining<T> = [T] extends [never] ? "done" : "work left";

type Chore = "dishes" | "laundry" | "hoovering";
type Finished = "dishes" | "laundry" | "hoovering";

const monday: Remaining<Exclude<Chore, "dishes">> = "work left";
const friday: Remaining<Exclude<Chore, Finished>> = "done";
console.log(monday, "->", friday);`,
      compilerResult: `No errors.`,
      output: `work left -> done`,
      note: `The message in the wrong version, about assigning to type never, is the typical trace of this mistake.`
    },
    {
      heading: `5.2 Notice any before it spreads`,
      level: `advanced`,
      paragraphs: [
        `Because any answers both branches, a helper fed with any produces a union that looks reasonable and hides the fact that checking has ended. A small detector relies on a property nothing else has: 0 extends 1 & T. For ordinary types 1 & T is 1, never or something smaller, and 0 does not fit. For any the intersection is any, and it fits.`,
        `Use it in type tests or to protect a public helper. In everyday code a lint rule against any does more good.`
      ],
      analogy: `A joker fits into every hand. To find it you ask for something that no regular card can do.`,
      wrongCode: `type IsAny<T> = 0 extends 1 & T ? true : false;

const parsed = JSON.parse('{"laps":12}');
const checked: IsAny<typeof parsed> = false;`,
      compilerError: `index.ts(4,7): error TS2322: Type 'false' is not assignable to type 'true'.`,
      code: `type IsAny<T> = 0 extends 1 & T ? true : false;
type Guess<T> = T extends string ? "text" : "other";

const parsed = JSON.parse('{"laps":12}');
const leaked: IsAny<typeof parsed> = true;
const typed: IsAny<{ laps: number }> = false;
const both: Guess<typeof parsed>[] = ["text", "other"];

console.log(leaked, typed, both.length);`,
      compilerResult: `No errors.`,
      output: `true false 2`,
      note: `JSON.parse is the usual source. Give its result the type unknown and the problem never starts.`
    }
  ]
};

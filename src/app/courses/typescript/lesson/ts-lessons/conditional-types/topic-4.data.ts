import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Pull a type out with infer`,
  level: `intermediate`,
  paragraphs: [
    `The right side of extends may contain a hole. Write infer and a name where you want to know what is there, and if the overall pattern matches, the name is available in the true branch. The compiler does the work of finding a type that fits.`,
    `Compare it with a regular expression. A plain conditional says whether the text matches. infer is the capture group.`,
    `This lesson covers what you need to read such types. Positions, multiple candidates and string parsing have a lesson of their own.`
  ],
  analogy: `A customs form asks "contents: ______". The form is the same for each parcel, and what you copy into your own list is whatever stands on the line.`,
  wrongCode: `type Payload<T> = T extends { body: infer Body } ? Body : "empty";

interface Telegram { to: string; body: string[] }

const words: Payload<Telegram> = "arriving monday";`,
  compilerError: `index.ts(5,7): error TS2322: Type 'string' is not assignable to type 'string[]'.`,
  code: `type Payload<T> = T extends { body: infer Body } ? Body : "empty";

interface Telegram { to: string; body: string[] }
interface Ping { sentBy: string }

const words: Payload<Telegram> = ["arriving", "monday"];
const nothing: Payload<Ping> = "empty";

console.log(words.join(" "), "|", nothing);`,
  compilerResult: `No errors.`,
  output: `arriving monday | empty`,
  note: `A name introduced by infer exists only in the true branch. Using it in the false branch gives a "Cannot find name" error.`,
  mistakes: [
    `Adding infer where an indexed access would do. If T is known to have a body, T["body"] is shorter and clearer.`,
    `Expecting infer to fail when the property is loosely typed. If body is any, the captured type is any as well.`
  ],
  edgeCases: [
    `When a pattern does not match, the false branch is taken without any message. A typo in a property name therefore shows up as an unexpected fallback, never as an error in the type itself.`
  ],
  subsections: [
    {
      heading: `4.1 Unwrap a container`,
      level: `intermediate`,
      paragraphs: [
        `The most common use is getting at the inside of something: the element of an array, the value in a Map, the result of a promise. One conditional per container, or a chain when a helper should accept several.`,
        `Returning T unchanged in the false branch gives you a helper that is safe to apply to anything. Returning never gives you one that complains. Decide which you want before you write it.`
      ],
      analogy: `Some parcels come in a box, some in a bag, and a pumpkin comes as it is. "Give me the thing itself" works for all three.`,
      wrongCode: `type Inside<T> =
  T extends readonly (infer Item)[] ? Item :
  T extends Map<unknown, infer Value> ? Value :
  T;

const stock = new Map([["tulip", 40], ["iris", 12]]);
const count: Inside<typeof stock> = "forty";`,
      compilerError: `index.ts(7,7): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `type Inside<T> =
  T extends readonly (infer Item)[] ? Item :
  T extends Map<unknown, infer Value> ? Value :
  T;

const stock = new Map([["tulip", 40], ["iris", 12]]);
const bouquets = [{ name: "Spring", stems: 9 }];

const count: Inside<typeof stock> = stock.get("iris") ?? 0;
const featured: Inside<typeof bouquets> = bouquets[0];
const plain: Inside<boolean> = true;
console.log(count, featured.name, plain);`,
      compilerResult: `No errors.`,
      output: `12 Spring true`,
      note: `unknown is fine for the Map's key position here: the pattern says that the key is of no interest.`
    },
    {
      heading: `4.2 Limit what infer may capture`,
      level: `advanced`,
      paragraphs: [
        `Since TypeScript 4.7 you can put a constraint on the hole: infer First extends string. The pattern matches only if the captured type fits the constraint, and in the true branch the name is known to be a string. Before that you needed a second conditional just to prove it.`,
        `This matters when the captured type goes into something that has its own constraint, like a template literal or Capitalize.`
      ],
      analogy: `"Take the first coin from the purse, but only if it is a euro." One instruction instead of taking it, looking at it and putting it back.`,
      wrongCode: `type Shout<List> = List extends readonly [infer First, ...unknown[]] ? \`\${First}!\` : "silence";`,
      compilerError: `index.ts(1,75): error TS2322: Type 'First' is not assignable to type 'string | number | bigint | boolean | null | undefined'.`,
      code: `type Shout<List> =
  List extends readonly [infer First extends string, ...unknown[]] ? \`\${Uppercase<First>}!\` : "silence";

const cheer: Shout<["goal", 3]> = "GOAL!";
const quiet: Shout<[3, "goal"]> = "silence";

console.log(cheer, quiet);`,
      compilerResult: `No errors.`,
      output: `GOAL! silence`,
      note: `The error for the wrong version is TS2322 inside the template: an unconstrained First may be anything, and not everything can be put into a string.`
    }
  ]
};

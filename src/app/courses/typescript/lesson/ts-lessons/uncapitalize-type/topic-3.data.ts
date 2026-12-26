import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Taking a name apart with infer`,
  level: `intermediate`,
  paragraphs: [
    `Template literal types can be used as patterns. Write T extends get\${infer Rest} and the compiler tries to match the literal T against it. If the text starts with get, Rest becomes everything behind it, and you can use Rest in the true branch. If not, the condition is false.`,
    `On its own this gives you "Platform" from "getPlatform". The capital letter is a leftover from the naming convention, and Uncapitalize<Rest> removes it. Those two steps, strip and lower, are the pattern this lesson keeps coming back to.`,
    `Matching is purely textual and works from left to right. A placeholder at the end takes all the remaining text. When fixed text stands between two placeholders, the first one takes as little as possible, up to the first place where that text occurs. When two placeholders stand next to each other, the first one receives exactly one character.`
  ],
  analogy: `To find out who sent a letter you cut the envelope along the top and look inside. The envelope was only a wrapper with a known shape, and you throw it away.`,
  wrongCode: `type FieldOf<Name extends string> =
  Name extends \`get\${infer Rest}\` ? Uncapitalize<Rest> : never;

const field: FieldOf<"getPlatform"> = "Platform";`,
  compilerError: `index.ts(4,7): error TS2322: Type '"Platform"' is not assignable to type '"platform"'.`,
  code: `type FieldOf<Name extends string> =
  Name extends \`get\${infer Rest}\` ? Uncapitalize<Rest> : never;

type Reader = "getPlatform" | "getDelayMinutes" | "refresh";
type Field = FieldOf<Reader>;

const fields: Field[] = ["platform", "delayMinutes"];
console.log(fields.join(", "));`,
  compilerResult: `No errors. refresh does not match the pattern, becomes never, and disappears from the union.`,
  output: `platform, delayMinutes`,
  note: `Returning never for names that do not match acts as a filter. Return Name instead if you prefer to keep them unchanged.`,
  mistakes: [
    `Forgetting the Uncapitalize and ending up with fields called Platform and DelayMinutes.`,
    `Using infer outside the extends part of a conditional type. It is allowed only there.`
  ],
  edgeCases: [
    `A name that consists of the prefix alone, such as get, matches with an empty rest and produces the key "". Exclude it if your source may contain it.`
  ],
  subsections: [
    {
      heading: `3.1 Words that only look like a prefix`,
      level: `advanced`,
      paragraphs: [
        `Text matching has no feeling for words. "gettysburg" begins with get, so FieldOf returns "tysburg" for it. Likewise "island" begins with is and "handle" does not begin with has, but "hash" does. Sooner or later one of those shows up in a real interface.`,
        `The convention itself offers the cure. After a true prefix comes a capital letter. So test the remainder: if Rest is equal to Uncapitalize<Rest>, there was no capital and the name should be rejected. The test also catches the empty remainder.`
      ],
      analogy: `A man named Doctor is not a doctor. If you want to know, look for the full stop and the licence, not for the word.`,
      wrongCode: `type FlagOf<Name extends string> =
  Name extends \`is\${infer Rest}\` ? Uncapitalize<Rest> : never;

const flags: FlagOf<"isDelayed" | "island">[] = ["delayed", "island"];`,
      compilerError: `index.ts(4,61): error TS2820: Type '"island"' is not assignable to type '"delayed" | "land"'. Did you mean '"land"'?`,
      code: `type FlagOf<Name extends string> = Name extends \`is\${infer Rest}\`
  ? Rest extends Uncapitalize<Rest>
    ? never
    : Uncapitalize<Rest>
  : never;

type Members = "isDelayed" | "island" | "is" | "isFull";
const flags: FlagOf<Members>[] = ["delayed", "full"];

function flagOf(name: string): string | undefined {
  const match = /^is([A-Z].*)$/.exec(name);
  return match?.[1] && match[1].charAt(0).toLowerCase() + match[1].slice(1);
}

console.log(flags);
console.log(["isDelayed", "island", "is", "isFull"].map(flagOf));`,
      compilerResult: `No errors.`,
      output: `[ 'delayed', 'full' ]
[ 'delayed', undefined, undefined, 'full' ]`,
      note: `A digit after the prefix, as in is24Hours, is rejected by the type because digits have no capital form. The regular expression rejects it as well. Decide on such cases once and write them down.`
    },
    {
      heading: `3.2 Several prefixes in one pattern`,
      level: `intermediate`,
      paragraphs: [
        `A pattern may contain a union. With \${"get" | "fetch" | "load"}\${infer Rest} all three prefixes are tried, and the remainder is inferred for whichever fits. That saves a chain of nested conditions.`,
        `If you need to know which prefix it was, match twice. The first pattern finds the remainder. The second pattern puts infer Verb in front of that remainder, which is now known text, and Verb is whatever stands before it. One pattern with two placeholders side by side does not work here, since the first placeholder would receive a single character.`
      ],
      analogy: `The mail room accepts envelopes in white, brown and grey. All three get opened the same way, and somebody notes the colour in case it matters later.`,
      wrongCode: `type Subject<Name extends string> =
  Name extends \`\${"add" | "remove"}\${infer Rest}\` ? Uncapitalize<Rest> : never;

const subject: Subject<"addPassenger" | "removeBag"> = "luggage";`,
      compilerError: `index.ts(4,7): error TS2322: Type '"luggage"' is not assignable to type '"passenger" | "bag"'.`,
      code: `type Call<Name extends string> = Name extends \`\${"add" | "remove"}\${infer Rest}\`
  ? Name extends \`\${infer Verb}\${Rest}\`
    ? { verb: Verb; subject: Uncapitalize<Rest> }
    : never
  : never;

function parseCall<N extends string>(name: N): Call<N> {
  const verb = name.startsWith("add") ? "add" : "remove";
  const rest = name.slice(verb.length);
  return { verb, subject: rest.charAt(0).toLowerCase() + rest.slice(1) } as Call<N>;
}

const first = parseCall("addPassenger");
const second = parseCall("removeBag");
console.log(first.verb, first.subject);
console.log(second.verb, second.subject);`,
      compilerResult: `No errors.`,
      output: `add passenger
remove bag`,
      note: `parseCall trusts that the name starts with one of the two verbs. For anything else the return type is never, which at least makes the result unusable for the caller.`
    }
  ]
};

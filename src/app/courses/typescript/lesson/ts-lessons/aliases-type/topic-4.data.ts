import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Recursive aliases for nested data`,
  level: `advanced`,
  paragraphs: [
    `An alias may mention itself, provided the reference sits inside something the compiler can postpone: a property, an array element, a tuple entry, or a type argument of an object type. That is what you need for data of unknown depth, such as comments with replies, folders in folders, or parsed JSON.`,
    `How does the compiler avoid running forever? It does not expand the alias when it reads it. It creates the outer object or array type and looks at the inner reference only when a check goes there. A value is finite, therefore the check ends.`,
    `A reference that would have to be resolved at once has no such exit. type Loop = Loop | string asks for the content of Loop in order to find the content of Loop. The compiler reports TS2456.`
  ],
  analogy: `A set of nesting dolls is described by one sentence: a doll contains nothing or a smaller doll. The sentence mentions itself, and still every set in the shop ends with a solid one.`,
  wrongCode: `type Answer = string | Answer;

const answer: Answer = "yes";`,
  compilerError: `index.ts(1,6): error TS2456: Type alias 'Answer' circularly references itself.`,
  code: `type Comment = {
  author: string;
  text: string;
  replies: Comment[];
};

function countComments(comment: Comment): number {
  return 1 + comment.replies.reduce((sum, reply) => sum + countComments(reply), 0);
}

function outline(comment: Comment, depth = 0): string[] {
  const line = \`\${"  ".repeat(depth)}\${comment.author}: \${comment.text}\`;
  return [line, ...comment.replies.flatMap((reply) => outline(reply, depth + 1))];
}

const thread: Comment = {
  author: "Vera",
  text: "Is the lake warm yet?",
  replies: [
    { author: "Tom", text: "17 degrees", replies: [{ author: "Vera", text: "So no", replies: [] }] },
    { author: "Ines", text: "Bring a wetsuit", replies: [] },
  ],
};
console.log(outline(thread).join("\\n"));
console.log(countComments(thread));`,
  compilerResult: `No errors.`,
  output: `Vera: Is the lake warm yet?
  Tom: 17 degrees
    Vera: So no
  Ines: Bring a wetsuit
4`,
  note: `The function that walks the data has the same form as the type: it handles one level and calls itself for the next.`,
  mistakes: [
    `Making a recursive property required without an end. type Chain = { next: Chain } compiles, but you cannot write a finite literal for it.`,
    `Assuming that the type limits depth. A structure ten thousand levels deep fits the type and overflows the stack in a recursive function.`
  ],
  edgeCases: [
    `Before TypeScript 3.7, recursion through arrays and tuples needed a helper interface. You may still find that workaround in old code.`
  ],
  subsections: [
    {
      heading: `4.1 A type for any JSON value`,
      level: `intermediate`,
      paragraphs: [
        `JSON has a definition that refers to itself: a value is a string, a number, a boolean, null, a list of values, or an object with values. The alias says just that. It is a good type for functions that store or send arbitrary data, since it rejects functions, dates and undefined before JSON.stringify drops or converts them.`,
        `Note that JSON.parse returns any, so assigning its result to this type is safe in form but tells you nothing about which kind of value you got. You still narrow step by step.`
      ],
      analogy: `Customs allows boxes that hold clothes, books, or other boxes that obey the same rule. You need no separate regulation for boxes in boxes in boxes.`,
      wrongCode: `type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

const snapshot: Json = { savedAt: new Date(0), tags: ["a"] };`,
      compilerError: `index.ts(3,7): error TS2322: Type '{ savedAt: Date; tags: string[]; }' is not assignable to type 'Json'.
  Types of property 'savedAt' are incompatible.
    Type 'Date' is not assignable to type 'Json | undefined'.
      Type 'Date' is not assignable to type '{ [key: string]: Json; }'.
        Index signature for type 'string' is missing in type 'Date'.`,
      code: `type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

function longestText(value: Json): number {
  if (typeof value === "string") return value.length;
  if (value === null || typeof value !== "object") return 0;
  const children = Array.isArray(value) ? value : Object.values(value);
  return Math.max(0, ...children.map(longestText));
}

const settings: Json = {
  title: "Sailing club",
  berths: [12, 14],
  contact: { mail: "office@club.example", phone: null },
};
console.log(longestText(settings));
console.log(longestText(JSON.parse('["a", ["abcd"]]')));`,
      compilerResult: `No errors.`,
      output: `19
4`,
      note: `Values typed by an interface do not fit an index signature, whereas those typed by an alias of an object literal type do. This is one of the few practical differences between the two when working with Json.`
    },
    {
      heading: `4.2 Recursive type functions and their depth limit`,
      level: `advanced`,
      paragraphs: [
        `Generic aliases can call themselves with changed arguments, usually inside a conditional type. That lets you process a tuple entry by entry or a string letter by letter. The compiler counts the nesting and stops with TS2589 when it gets too deep.`,
        `Since 4.5 it treats tail calls better: if the recursive call is the complete result of a branch, and not a piece of a larger type, far more steps are possible. The trick is an extra parameter that carries the intermediate result.`
      ],
      analogy: `Counting a pile of plates by putting each counted one on a second pile needs two piles, no matter how many plates there are. Remembering "one plus the rest" for each of them in your head gets hard quickly.`,
      wrongCode: `type Repeat<Text extends string, Times extends number, Done extends 0[] = []> =
  Done["length"] extends Times ? "" : \`\${Text}\${Repeat<Text, Times, [...Done, 0]>}\`;

type Dashes = Repeat<"-", 60>;`,
      compilerError: `index.ts(4,15): error TS2589: Type instantiation is excessively deep and possibly infinite.`,
      code: `type Repeat<
  Text extends string,
  Times extends number,
  Done extends 0[] = [],
  Result extends string = "",
> = Done["length"] extends Times
  ? Result
  : Repeat<Text, Times, [...Done, 0], \`\${Result}\${Text}\`>;

type Rule = Repeat<"-", 60>;
type Dots = Repeat<".", 3>;

const ellipsis: Dots = "...";
const isRule = (line: string): line is Rule => line === "-".repeat(60);

console.log(ellipsis, isRule("---"), isRule("-".repeat(60)));`,
      compilerResult: `No errors.`,
      output: `... false true`,
      note: `Sixty steps failed in the first form and pass in the second. For real projects the better question is whether the type has to count at all.`
    }
  ]
};

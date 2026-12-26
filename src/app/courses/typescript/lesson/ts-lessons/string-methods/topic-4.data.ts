import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Cleaning and building strings`,
  level: `intermediate`,
  paragraphs: [
    `Input from people needs cleaning before you compare or store it. trim removes whitespace at both ends, including tabs and line breaks, and trimStart and trimEnd take care of one side. toLowerCase and toUpperCase level the case.`,
    `Going the other way, padStart, padEnd and repeat help to build text of a fixed width. The first argument of the pad methods is the total length you want, not the number of characters to add. Text that is already longer comes back unchanged.`,
    `All of these return plain string. For a value whose type is a union of literals, that means you lose the literal: calling toLowerCase on "GET" yields string, not "get". The compiler does not run the method in its head.`
  ],
  analogy: `Before you file letters you take off the envelope, smooth the page and stamp the date in the same corner. The content stays as it is, but afterwards they all fit in the same folder.`,
  wrongCode: `type Size = "small" | "large";

const typed = "  LARGE ";
const size: Size = typed.trim().toLowerCase();`,
  compilerError: `index.ts(4,7): error TS2322: Type 'string' is not assignable to type 'Size'.`,
  code: `const sizes = ["small", "large"] as const;
type Size = (typeof sizes)[number];

function parseSize(input: string): Size | undefined {
  const cleaned = input.trim().toLowerCase();
  return sizes.find((size) => size === cleaned);
}

console.log(parseSize("  LARGE "));
console.log(parseSize("medium"));`,
  compilerResult: `No errors.`,
  output: `large
undefined`,
  note: `Looking the cleaned text up in a list of allowed values returns the literal type without a cast. This little pattern replaces most uses of as.`,
  mistakes: [
    `Reading padStart(5) as "add five spaces". It means "make the result at least five characters long".`,
    `Trimming at the moment of comparison in one place and forgetting it in another. Clean once, when the text comes in.`
  ],
  edgeCases: [
    `trim does not touch whitespace in the middle. Collapse that with split on whitespace and join, or with a replace.`
  ],
  subsections: [
    {
      heading: `4.1 Columns and codes with padding`,
      level: `beginner`,
      paragraphs: [
        `Numbers in a report line up when every column has the same width. padStart pushes text to the right, which suits numbers. padEnd fills up on the right side and suits names. A second argument sets the filler, "0" for codes and clock times for instance.`,
        `Only strings have these methods. A number needs String or toFixed first, and the compiler will tell you if you forget.`
      ],
      analogy: `Coin rolls at the bank all have the same length. If there are too few coins, a paper plug fills the gap so that the rolls can be stacked.`,
      wrongCode: `const minutes = 7;
console.log(minutes.padStart(2, "0"));`,
      compilerError: `index.ts(2,21): error TS2339: Property 'padStart' does not exist on type '7'.`,
      code: `const stops: [string, number, number][] = [
  ["Harbour", 6, 5],
  ["Old Town", 6, 48],
  ["Airport", 11, 2],
];

for (const [stop, hour, minute] of stops) {
  const time = \`\${String(hour).padStart(2, "0")}:\${String(minute).padStart(2, "0")}\`;
  console.log(stop.padEnd(10, ".") + time);
}
console.log("=".repeat(15));`,
      compilerResult: `No errors.`,
      output: `Harbour...06:05
Old Town..06:48
Airport...11:02
===============`,
      note: `repeat throws a RangeError for negative counts. If the count is calculated, wrap it in Math.max(0, count).`
    },
    {
      heading: `4.2 Case conversion and its limits`,
      level: `intermediate`,
      paragraphs: [
        `Converting to one case is the usual way to compare without regard to capitals. It works for most text. A few languages have rules of their own, Turkish with its two letters i being the known example, and there toLocaleUpperCase accepts a language tag.`,
        `The length may change on the way. The German letter ß becomes SS in capitals, so positions found in the original text do not have to be valid in the converted one.`
      ],
      analogy: `Shouting a name across the yard and whispering it should reach the same child. Writing it in capitals on a form sometimes needs an additional box.`,
      wrongCode: `const cities = ["izmir", "bursa"];
const upper: string[] = cities.map((city) => city.toLocaleUpperCase(90));`,
      compilerError: `index.ts(2,69): error TS2345: Argument of type '90' is not assignable to parameter of type 'string | string[] | undefined'.`,
      code: `const street = "Hauptstraße";

console.log(street.toUpperCase(), street.length, street.toUpperCase().length);
console.log("izmir".toUpperCase(), "izmir".toLocaleUpperCase("tr-TR"));

const sameWord = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();
console.log(sameWord("Invoice", "INVOICE"));`,
      compilerResult: `No errors.`,
      output: `HAUPTSTRASSE 11 12
IZMIR İZMİR
true`,
      note: `Search in the converted text and cut from the converted text. Mixing positions from one with content from the other goes wrong exactly with the names your testers did not think of.`
    },
    {
      heading: `4.3 Keeping literal types through a method`,
      level: `advanced`,
      paragraphs: [
        `Sometimes you know the relation between input and output on the type level too. TypeScript has the helper types Uppercase and Lowercase for that, among others. A small wrapper function can combine the runtime call with the matching type.`,
        `Inside the wrapper an assertion is needed, as the declared return type of toUpperCase is string. It is a justified one, since method and type perform the same conversion for ordinary letters. Outside, callers get precise literals.`
      ],
      analogy: `A translator with a sworn stamp takes responsibility once, in the office. Every authority that receives the document may then trust the stamp without reading both languages.`,
      wrongCode: `type Method = "get" | "post";

function toHeader(method: Method): Uppercase<Method> {
  return method.toUpperCase();
}`,
      compilerError: `index.ts(4,3): error TS2322: Type 'string' is not assignable to type '"GET" | "POST"'.`,
      code: `type Method = "get" | "post";

function upper<Text extends string>(text: Text): Uppercase<Text> {
  return text.toUpperCase() as Uppercase<Text>;
}

const method: Method = "post";
const header = upper(method);
const isWrite: boolean = header === "POST";
console.log(header, isWrite);

const greeting: "HELLO" = upper("hello");
console.log(greeting);`,
      compilerResult: `No errors.`,
      output: `POST true
HELLO`,
      note: `Write such a wrapper once and put it in a shared file. The lessons on Lowercase and Capitalize go deeper into these types.`
    }
  ]
};

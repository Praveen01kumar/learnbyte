import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Cutting and splitting`,
  level: `beginner`,
  paragraphs: [
    `slice takes a start and an end position and returns what lies between them. The end is not included, so slice(0, 4) gives four characters. Leave the end out to go to the end of the text. Negative numbers count from the back.`,
    `Out-of-range positions never throw. slice clamps them and returns as much as there is, possibly the empty string. For types this means the result is always string, and for you it means that a too-short input goes unnoticed unless you check the length.`,
    `The strict signature earns its keep with numbers that come from elsewhere. A position read from a form is a string, and slice only takes numbers.`
  ],
  analogy: `Cutting a baguette between two marks gives you the part in between. If the second mark lies beyond the end, you get everything up to the crust, and the knife does not complain.`,
  wrongCode: `const phone = "+31201234567";
const cutField = "3";
console.log(phone.slice(cutField));`,
  compilerError: `index.ts(3,25): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
  code: `const flight = "KL1023-20270614-AMS";

const carrier = flight.slice(0, 2);
const date = flight.slice(7, 15);
const airport = flight.slice(-3);

console.log(carrier, date, airport);
console.log(\`\${date.slice(0, 4)}-\${date.slice(4, 6)}-\${date.slice(6)}\`);
console.log(\`[\${flight.slice(40)}]\`);`,
  compilerResult: `No errors.`,
  output: `KL 20270614 AMS
2027-06-14
[]`,
  note: `Fixed positions suit fixed formats only. If one of the parts can vary in length, split on the separator instead.`,
  mistakes: [
    `Using substr. It is a legacy method whose second argument is a length, and TypeScript marks it as deprecated.`,
    `Expecting the end position to be included. slice(0, 1) is one character.`
  ],
  edgeCases: [
    `Slicing by position can cut an emoji in half, because many of them occupy two positions. The sixth topic shows how to deal with that.`
  ],
  subsections: [
    {
      heading: `3.1 slice or substring`,
      level: `intermediate`,
      paragraphs: [
        `substring does almost the same job with two old quirks. It treats negative numbers as zero, and it swaps its arguments if the first is larger than the second. Both hide mistakes instead of revealing them.`,
        `Use slice everywhere and you only have one set of rules to remember, which happens to be the same as for arrays.`
      ],
      analogy: `One shop assistant who hears "from shelf five to shelf two" asks what you mean. The other shrugs and brings you shelves two to five. The second one seems friendlier until you had actually mixed up the numbers.`,
      wrongCode: `const label = "BATCH-0077";
const batchNo: number = label.substring(6);`,
      compilerError: `index.ts(2,7): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `const label = "BATCH-0077";

console.log("slice    ", \`[\${label.slice(-4)}]\`, \`[\${label.slice(5, 0)}]\`);
console.log("substring", \`[\${label.substring(-4)}]\`, \`[\${label.substring(5, 0)}]\`);

const batchNo = Number(label.slice(6));
console.log(batchNo + 1);`,
      compilerResult: `No errors.`,
      output: `slice     [0077] []
substring [BATCH-0077] [BATCH]
78`,
      note: `Digits cut out of a text are still text. Convert with Number and decide what should happen when the result is NaN.`
    },
    {
      heading: `3.2 From text to list and back`,
      level: `beginner`,
      paragraphs: [
        `split cuts a string at each separator and returns string[]. Its counterpart is join on arrays. Together they cover a lot of everyday parsing: comma-separated values, paths, words.`,
        `What split cannot tell the compiler is how many parts you will get. Under default settings, destructuring gives you variables of type string even if the text had no separator at all. A default value in the destructuring pattern, or the option noUncheckedIndexedAccess, closes that gap.`
      ],
      analogy: `Breaking a chocolate bar along its grooves gives as many pieces as there were grooves plus one. If someone hands you a bar without grooves, you still get one piece, and nobody warned you.`,
      wrongCode: `const line = "tomatoes";
const [article, amount] = line.split(";");
const total: number = amount.length;`,
      compilerError: `index.ts(3,23): error TS18048: 'amount' is possibly 'undefined'.`,
      code: `function parseItem(line: string): string {
  const [article = "", amount = "1"] = line.split(";");
  return \`\${amount} x \${article.trim()}\`;
}

console.log(parseItem("tomatoes;6"));
console.log(parseItem("bread "));
console.log("a//b".split("/"));
console.log("".split(","), "".split(",").length);`,
      compilerResult: `No errors. The snippet is compiled with noUncheckedIndexedAccess, and the default values satisfy it.`,
      output: `6 x tomatoes
1 x bread
[ 'a', '', 'b' ]
[ '' ] 1`,
      note: `Splitting an empty string by a comma gives a list with one empty string, not an empty list. Filter out blanks if they would be counted.`
    }
  ]
};

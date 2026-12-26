import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Searching inside text`,
  level: `beginner`,
  paragraphs: [
    `Three methods answer yes-or-no questions: includes, startsWith and endsWith. They return a boolean, read like English and need no comparison with a magic number. All of them are case-sensitive.`,
    `An optional second argument sets a position. For includes and startsWith it says where to begin. For endsWith it says how much of the string to consider, as if the text ended there.`,
    `The compiler guards the argument type. Searching for a number in a string is an error, whereas JavaScript would convert it quietly. If you mean the digits, say so with String(value).`
  ],
  analogy: `Looking for a street sign from a bus: does the name contain "Mill", does it begin with "Upper", does it end in "Lane"? You do not need to know at which letter.`,
  wrongCode: `const trackingCode = "DE-4471-X";
console.log(trackingCode.includes(4471));`,
  compilerError: `index.ts(2,35): error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.`,
  code: `const files = ["report-final.PDF", "beach.webp", "report-draft.pdf"];

const reports = files.filter((file) => file.startsWith("report"));
const pdfs = files.filter((file) => file.toLowerCase().endsWith(".pdf"));

console.log(reports.length, pdfs);
console.log("report-final.PDF".includes("final"), "beach.webp".startsWith("each", 1));`,
  compilerResult: `No errors.`,
  output: `2 [ 'report-final.PDF', 'report-draft.pdf' ]
true true`,
  note: `includes, startsWith and endsWith compare exactly. If the text comes from a person, bring both sides to the same case first.`,
  mistakes: [
    `Writing if (text.indexOf("x")). For a match at the start the result is 0, which is falsy, and for no match it is -1, which is truthy. The condition is wrong in both cases.`,
    `Passing a regular expression to includes. The compiler refuses it, since only strings are allowed there. Use test on the expression.`
  ],
  edgeCases: [
    `Every string includes the empty string. An empty search box therefore matches everything, which is often what you want and sometimes not.`
  ],
  subsections: [
    {
      heading: `2.1 Positions with indexOf and lastIndexOf`,
      level: `beginner`,
      paragraphs: [
        `When you need to know where, use indexOf for the first match and lastIndexOf for the last. Both return a number, and -1 means not found. That -1 is an ordinary number as far as the type system is concerned, so nobody will remind you to check it.`,
        `The danger is passing it on. A negative position is meaningful to slice, where -1 means "the last character", and the result is a string that looks plausible.`
      ],
      analogy: `A clerk who cannot find your file writes "shelf minus one" on the slip. The next clerk goes to the last shelf and hands you somebody else's.`,
      wrongCode: `function nameWithoutExtension(file: string): string {
  return file.slice(0, file.lastIndexOf("."));
}

console.log(nameWithoutExtension("notes.txt"));
console.log(nameWithoutExtension("README"));`,
      compilerError: `No compiler error. At runtime:
notes
READM`,
      code: `function nameWithoutExtension(file: string): string {
  const dot = file.lastIndexOf(".");
  return dot === -1 ? file : file.slice(0, dot);
}

console.log(nameWithoutExtension("notes.txt"));
console.log(nameWithoutExtension("README"));
console.log(nameWithoutExtension("backup.tar.gz"));`,
      compilerResult: `No errors.`,
      output: `notes
README
backup.tar`,
      note: `Handle -1 on the very next line, before the number goes anywhere else.`
    },
    {
      heading: `2.2 Counting and finding every match`,
      level: `intermediate`,
      paragraphs: [
        `No built-in method counts occurrences. For plain text you can loop with indexOf and start each search behind the previous match, using the second argument. That makes overlaps and empty search terms your decision.`,
        `Watch the loop's exit. A search term of zero length is found at every position, so a loop that advances by its length never ends. Guard against it.`
      ],
      analogy: `Counting red cars from a bridge works as long as you look further down the road after each one. If you keep staring at the same car you will be there until evening.`,
      wrongCode: `function countOf(text: string, term: string): number {
  let count = 0;
  let from = text.indexOf(term);
  while (from) {
    count += 1;
    from = text.indexOf(term, from + term.length);
  }
  return count.toString();
}`,
      compilerError: `index.ts(8,3): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `function countOf(text: string, term: string): number {
  if (term === "") return 0;
  let count = 0;
  let from = text.indexOf(term);
  while (from !== -1) {
    count += 1;
    from = text.indexOf(term, from + term.length);
  }
  return count;
}

const chorus = "row row row your boat";
console.log(countOf(chorus, "row"));
console.log(countOf(chorus, "sail"), countOf(chorus, ""));`,
      compilerResult: `No errors.`,
      output: `3
0 0`,
      note: `The compiler catches the returned string in the wrong version. It does not catch while (from), which would loop over -1 forever. Types help with the first kind of mistake only.`
    }
  ]
};

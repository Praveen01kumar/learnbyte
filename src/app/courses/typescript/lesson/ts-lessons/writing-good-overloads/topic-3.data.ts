import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Simpler tools that often win`,
  level: `intermediate`,
  paragraphs: [
    `Before you write a second signature, try three other tools in this order: an optional or default parameter, a union parameter, a generic. Each needs a single signature. Each gives shorter error messages, and each keeps working when the function is passed around as a value.`,
    `The test is about the return type. Does it change with the form of the call? If not, use an optional parameter or a union. If it changes along with the input type in a uniform way, a generic says it in one line. Overloads are left with the irregular cases, where the forms have little in common.`,
    `This matters most in shared code. Every signature is something to read in the documentation, to keep in order, and to test. Three signatures which could have been one are a tax on each of your callers.`
  ],
  analogy: `A drawer with a bread knife, a cheese knife and a tomato knife looks well equipped. Most kitchens need one good knife and keep the special one for the oysters.`,
  wrongCode: `function banner(text: string): string;
function banner(text: string, width: number): string;
function banner(text: string, width: number, fill: string): string;
function banner(text: string, width = 20, fill = "="): string {
  return text.padEnd(width, fill);
}

const settings: [string, number?] = ["SALE ", 9];
console.log(banner(...settings));`,
  compilerError: `index.ts(9,20): error TS2345: Argument of type 'number | undefined' is not assignable to parameter of type 'number'.
  Type 'undefined' is not assignable to type 'number'.`,
  code: `function banner(text: string, width = 20, fill = "="): string {
  return text.padEnd(width, fill);
}

const settings: [string, number?] = ["SALE ", 9];
console.log(banner(...settings));
console.log(banner("OPEN ", 12, "-"));
console.log(banner("CLOSED "));`,
  compilerResult: `No errors.`,
  output: `SALE ====
OPEN -------
CLOSED =============`,
  note: `Default values document themselves in the signature that the editor shows. The three overloads told the reader less in more lines.`,
  mistakes: [
    `Listing one overload per number of arguments. That is what optional parameters are for.`,
    `Copying a pattern from an old .d.ts file. Many of them were written before the language had the feature that replaces them.`
  ],
  edgeCases: [
    `Forms in which an argument is skipped in the middle, such as (name, options) and (name, date, options), cannot be written with optional parameters. An options object is a better design than overloads for most of them.`
  ],
  subsections: [
    {
      heading: `3.1 A generic that replaces a family`,
      level: `intermediate`,
      paragraphs: [
        `If the signatures form a series in which the result repeats the input type, you are writing a generic by hand. The series also ends somewhere. The tenth type that somebody needs is not on it.`,
        `One type parameter covers all of them, including those that do not exist yet.`
      ],
      analogy: `A label printer with one button for each name in the office needs a new button for every new colleague. A keyboard would have done.`,
      wrongCode: `function latest(items: string[]): string | undefined;
function latest(items: number[]): number | undefined;
function latest(items: string[] | number[]): string | number | undefined {
  return items[items.length - 1];
}

console.log(latest([true, false]));`,
      compilerError: `index.ts(7,13): error TS2769: No overload matches this call.
  Overload 2 of 2, '(items: number[]): number | undefined', gave the following error.
    Type 'boolean' is not assignable to type 'number'.
  Overload 2 of 2, '(items: number[]): number | undefined', gave the following error.
    Type 'boolean' is not assignable to type 'number'.`,
      code: `function latest<Item>(items: readonly Item[]): Item | undefined {
  return items[items.length - 1];
}

console.log(latest(["draft", "review"])?.toUpperCase());
console.log(latest([3, 5, 8])?.toFixed(1));
console.log(latest([true, false]));`,
      compilerResult: `No errors.`,
      output: `REVIEW
8.0
false`,
      note: `Look for lines in which only one type name changes. That name is your type parameter.`
    },
    {
      heading: `3.2 Overloads or a conditional return type`,
      level: `advanced`,
      paragraphs: [
        `A generic with a conditional return type can also link input and output: T extends string ? number : number[]. It handles unions gracefully, since the condition distributes over them. That is its real advantage over an overload list.`,
        `The price is paid inside. TypeScript 5.0 cannot check a return statement against an unresolved condition, so you need an assertion in the body. For two or three plain cases I find overloads easier to read. For a mapping with many cases, use a lookup type.`
      ],
      analogy: `Two printed timetables, one for weekdays and one for Sundays, are quicker to read than a single one full of footnotes. With nine kinds of days, the footnotes begin to win.`,
      wrongCode: `function pagesOf<T extends string | string[]>(book: T): T extends string ? number : number[] {
  if (Array.isArray(book)) {
    return book.map((title) => title.length * 10);
  }
  return book.length * 10;
}`,
      compilerError: `index.ts(3,5): error TS2322: Type 'number[]' is not assignable to type 'T extends string ? number : number[]'.
index.ts(5,3): error TS2322: Type 'number' is not assignable to type 'T extends string ? number : number[]'.`,
      code: `type PageCount<T> = T extends string ? number : number[];

function pagesOf<T extends string | string[]>(book: T): PageCount<T> {
  const count = (title: string): number => title.length * 10;
  const input: string | string[] = book;
  const result = typeof input === "string" ? count(input) : input.map(count);
  return result as PageCount<T>;
}

const single: number = pagesOf("Moss");
const several: number[] = pagesOf(["Moss", "Fern"]);
const either = (choice: string | string[]): number | number[] => pagesOf(choice);
console.log(single, several.join(","), either("Lichen"));`,
      compilerResult: `No errors.`,
      output: `40 40,40 60`,
      note: `The assertion in the last line of the function is unchecked, just like the link between an overload and its body. Neither form gives you a proof.`
    }
  ]
};

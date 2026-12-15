import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Using arrays type-safely: mutators, callbacks and return types`,
  level: `beginner`,
  paragraphs: [
    `Declaring the type is the easy half. The harder half is knowing what the standard methods hand back to you, because several of them return something a little different from what the name suggests. pop and shift return T | undefined, since the list might be empty. find returns T | undefined for the same reason. splice returns an array of the removed items, not the item itself. Once you know these return types by heart, a lot of "possibly undefined" errors stop being surprising.`,
    `The reason the compiler knows all this is that every method is declared on the Array<T> interface with T as a placeholder. When you call marks.map(m => m / 100), the checker infers the callback parameter from T, checks the callback body, and uses what the callback returns to fill in the second placeholder, producing number[]. You get the callback parameter types for free, which is why you almost never annotate the arguments of map or filter.`,
    `This topic walks through the mutating methods first, then the methods that ask questions, the ones that transform, the trick for cleaning out undefined, and finally copies and sorting. The running example is a playlist queue and a list of marks; the habits carry over to every kind of list.`
  ],
  analogy: `A cashier counting the till knows a drawer can be empty. If you ask "what is the top note in the drawer?", a careful answer is either a note or "nothing there". The method return types are that careful answer: pop and find tell you the honest truth about an empty list instead of pretending there is always something.`,
  wrongCode: `const queue: string[] = ["Dawn Chorus", "Night Bus"];
const nextUp: string = queue.shift();`,
  compilerError: `index.ts(2,7): error TS2322: Type 'string | undefined' is not assignable to type 'string'.
  Type 'undefined' is not assignable to type 'string'.`,
  code: `const queue: string[] = ["Dawn Chorus", "Night Bus", "Paper Boats"];
queue.push("Slow Lanterns");
queue.unshift("Intro Tape");
const played = queue.shift();
const lastSong = queue.pop();
const removed = queue.splice(1, 1);
console.log(played, lastSong, removed, queue);
console.log(queue.at(-1));`,
  compilerResult: `No errors. played and lastSong are string | undefined, removed is string[].`,
  output: `Intro Tape Slow Lanterns [ 'Night Bus' ] [ 'Dawn Chorus', 'Paper Boats' ]
Paper Boats`,
  note: `splice is the odd one out. It mutates the array and also returns an array, which people confuse with a copy. Writing const rest = queue.splice(1) removes the items from queue; it does not just look at them.`,
  mistakes: [
    `Silencing the T | undefined result of pop or find with a non-null assertion (queue.pop()!) instead of handling the empty list. It compiles, and then crashes when the list really is empty.`,
    `Calling sort() on numbers without a comparator. The default order compares items as strings, so 100 sorts before 9.`,
    `Using reduce without an initial value on a list that may be empty. At runtime this throws "TypeError: Reduce of empty array with no initial value".`
  ],
  edgeCases: [
    `Under lib ES2018 or lower, calling flat or flatMap gives TS2550: Property 'flat' does not exist on type 'number[][]'. Do you need to change your target library? Try changing the 'lib' compiler option to 'es2019' or later.`,
    `forEach ignores the return value of its callback and cannot be stopped early. If you need break, continue or await in a loop body, use for...of instead.`
  ],
  subsections: [
    {
      heading: `2.1 Asking questions: find, some, every and includes`,
      level: `beginner`,
      paragraphs: [
        `find hands back the first item that passes your test, or undefined when none does, so its return type is T | undefined. some and every both return a plain boolean: "does at least one item pass" and "do all of them pass". findIndex returns a number, and -1 is its way of saying "not found", which the type system cannot see, so check for it yourself.`,
        `includes is where literal types get awkward. If your array has the type Genre[] and Genre is a union of three string literals, includes only accepts a Genre as its argument. A plain string you got from a form or a URL is rejected with TS2345. The compiler is being strict on purpose, since a string that is not a Genre can never be found in that array, but it does make the very natural "is this input one of my values?" check feel backwards.`,
        `The easy way out is to ask the question with some, comparing each item to the plain string. That keeps the array type honest without a cast. A cast of the array to string[] also works, but it throws away the protection for the rest of the function.`
      ],
      analogy: `A shop assistant looking for "the first blue shirt" can come back with a shirt or with empty hands, which is find. "Is there any blue shirt?" and "Are all shirts blue?" are yes/no answers, which is some and every. If a customer asks for a colour that is not even in the shop's colour chart, the assistant would not bother searching, and that is how includes treats a string outside the union.`,
      wrongCode: `type Genre = "rock" | "jazz" | "pop";
const favourites: Genre[] = ["rock", "jazz"];

function isFavourite(genre: string): boolean {
  return favourites.includes(genre);
}`,
      compilerError: `index.ts(5,30): error TS2345: Argument of type 'string' is not assignable to parameter of type 'Genre'.`,
      code: `type Genre = "rock" | "jazz" | "pop";
const favourites: Genre[] = ["rock", "jazz"];
const marks = [72, 38, 91, 65];

const firstFail = marks.find(m => m < 40);
const hasDistinction = marks.some(m => m >= 90);
const allPassed = marks.every(m => m >= 40);
const failIndex = marks.findIndex(m => m < 40);

function isFavourite(genre: string): boolean {
  return favourites.some(g => g === genre);
}
console.log(firstFail, hasDistinction, allPassed, failIndex);
console.log(isFavourite("jazz"), isFavourite("metal"));`,
      compilerResult: `No errors. firstFail is number | undefined; hasDistinction and allPassed are boolean.`,
      output: `38 true false 1
true false`,
      note: `A type guard such as (g): g is Genre on a helper function lets you narrow a string to Genre first, and then includes works too. That trick comes back in topic 5.`
    },
    {
      heading: `2.2 Transforming: map, filter and reduce`,
      level: `beginner`,
      paragraphs: [
        `map takes a callback and builds a new array out of whatever the callback returns, so the result type is an array of the callback's return type. filter keeps the same item type and gives you a shorter array. Both return new arrays and leave the original alone, which is why they are the safe pair for most of your list work.`,
        `reduce has more than one overload and is the method that causes the most confusion. Without an initial value, the accumulator and the items share one type T, so (sum, m) => sum + m is fine on numbers. With an initial value, TypeScript infers the accumulator type from that value. If the initial value is {} or [], the inferred type is too narrow, and writing into it fails. The remedy is to pass the accumulator type yourself as the type argument, reduce<Buckets>(...), so the callback and the starting value are both checked against it.`,
        `Notice the literal types in the result of marks.map(m => (m >= 40 ? "pass" : "fail")). The compiler keeps them as ("pass" | "fail")[], not string[], because that is what the callback really returns. That is more useful than it sounds, since the labels can flow straight into code that expects only those two words.`
      ],
      analogy: `Marking a pile of exam sheets is a map: one mark sheet in, one grade out. Picking out the sheets above the pass line is a filter. Adding all the marks into one class total is a reduce, and if you start with a blank tally sheet, that sheet needs columns for every result you will write on it, or you will have nowhere to put the entries.`,
      wrongCode: `const marks = [72, 38, 91, 65];
const buckets = marks.reduce((acc, m) => {
  acc[m >= 40 ? "pass" : "fail"] = m;
  return acc;
}, {});`,
      compilerError: `index.ts(3,3): error TS7053: Element implicitly has an 'any' type because expression of type '"pass" | "fail"' can't be used to index type '{}'.
  Property 'pass' does not exist on type '{}'.`,
      code: `const marks = [72, 38, 91, 65];
const percentages = marks.map(m => m / 100);
const labels = marks.map(m => (m >= 40 ? "pass" : "fail"));
const passed = marks.filter(m => m >= 40);
const total = marks.reduce((sum, m) => sum + m, 0);

type Buckets = { pass: number[]; fail: number[] };
const buckets = marks.reduce<Buckets>(
  (acc, m) => {
    acc[m >= 40 ? "pass" : "fail"].push(m);
    return acc;
  },
  { pass: [], fail: [] }
);
console.log(percentages, labels, passed.length, total);
console.log(buckets);`,
      compilerResult: `No errors. labels is ("pass" | "fail")[], total is number, buckets is Buckets.`,
      output: `[ 0.72, 0.38, 0.91, 0.65 ] [ 'pass', 'fail', 'pass', 'pass' ] 3 266
{ pass: [ 72, 91, 65 ], fail: [ 38 ] }`,
      note: `If you are tempted to write reduce((acc, x) => ..., {} as Buckets), the cast works, but the explicit type argument is safer, since a cast would also accept a starting value that is missing a key.`
    },
    {
      heading: `2.3 Removing undefined and null with a type predicate`,
      level: `intermediate`,
      paragraphs: [
        `Lists with holes in them come up all the time. A lookup that may fail gives you an (string | undefined)[], and you filter out the undefined entries. At runtime that works. At compile time, in TypeScript 5.0, filter(t => t !== undefined) still returns (string | undefined)[], because the compiler does not read the callback body to work out that it removes undefined.`,
        `The tool for this is a user-defined type predicate: a function whose return type is written as parameter is Type. filter has an overload that accepts such a predicate and narrows the result array to match. You can write the predicate inline, (t): t is string => t !== undefined, or make a small generic helper such as isPresent and reuse it for strings, numbers and objects.`,
        `Be honest in the body. The compiler trusts the predicate completely. If you write value is string and then return true for everything, nothing will complain and your "string[]" will contain undefined. Keep the check simple and obviously equal to the type claim.`
      ],
      analogy: `A guest list where some names are crossed out and some lines are blank. A person tidying it for the caterer rubs out the blank lines and then writes "names only" at the top. The type predicate is that act of rubbing out and rewriting the heading, and it is only trustworthy if the person really did rub out every blank.`,
      wrongCode: `const rawTitles: (string | undefined)[] = ["Dawn Chorus", undefined, "Night Bus"];
const titles: string[] = rawTitles.filter(t => t !== undefined);`,
      compilerError: `index.ts(2,7): error TS2322: Type '(string | undefined)[]' is not assignable to type 'string[]'.
  Type 'string | undefined' is not assignable to type 'string'.
    Type 'undefined' is not assignable to type 'string'.`,
      code: `const rawTitles: (string | undefined)[] = ["Dawn Chorus", undefined, "Night Bus", undefined];

function isPresent<T>(value: T | undefined | null): value is T {
  return value !== undefined && value !== null;
}

const titles: string[] = rawTitles.filter(isPresent);
const shouting = rawTitles
  .filter((t): t is string => t !== undefined)
  .map(t => t.toUpperCase());
console.log(titles, shouting);`,
      compilerResult: `No errors. Both titles and shouting are string[].`,
      output: `[ 'Dawn Chorus', 'Night Bus' ] [ 'DAWN CHORUS', 'NIGHT BUS' ]`,
      note: `TypeScript 5.5 (course only, not usable in this site's code on 5.0.4): the compiler infers the predicate from a body like t => t !== undefined, so the hand-written t is string annotation becomes optional there. Checked with the latest compiler in a scratch folder.`
    },
    {
      heading: `2.4 Copies, sort and the newer library methods`,
      level: `intermediate`,
      paragraphs: [
        `sort, reverse, splice, push, pop, shift, unshift and fill all change the array they are called on. That includes the array you passed into your function, which is why a "sort the marks" helper can quietly reorder somebody else's data. The standard fix is to copy first. The spread form [...marks] makes a new array in one line; Array.from(marks) and marks.slice() do the same job.`,
        `Copies made this way are shallow. The new array has its own list of slots, but if the items are objects, both arrays point at the very same objects. Changing marks[0].total through the copy changes it in the original as well. When you need independent items, copy the objects too (map with a spread), or use structuredClone where the runtime has it.`,
        `JavaScript added non-mutating twins in ES2023: toSorted, toReversed, toSpliced and with. TypeScript only ships their types from 5.2, and the lib has to include es2023, so on this site's 5.0.4 the call below is an error. The pattern of copy first, then mutate, works everywhere and compiles to the same thing.`
      ],
      analogy: `Sorting the attendance register in place is like rearranging the pages of the only copy in the staff room. Everyone who looks for their row afterwards finds the page order changed. Photocopying the register and sorting the copy leaves the original untouched, though if the register has stapled-in notes, the photocopy only copies what is printed on the page.`,
      wrongCode: `const marks = [72, 38, 91, 65];
const ranked = marks.toSorted((a, b) => b - a);`,
      compilerError: `index.ts(2,22): error TS2339: Property 'toSorted' does not exist on type 'number[]'.`,
      code: `const marks = [72, 38, 91, 65];
const ranked = [...marks].sort((a, b) => b - a);
console.log(ranked, marks);

const sameArray = marks;
sameArray.sort((a, b) => a - b);
console.log(marks);

const sheets = [[72, 38], [91], [65, 80]];
const flatMarks = sheets.flat();
const doubled = sheets.flatMap(sheet => sheet.map(m => m * 2));
const copy = Array.from(marks);
console.log(flatMarks, doubled, copy === marks);`,
      compilerResult: `No errors. flatMarks is number[]; both flat and flatMap need lib ES2019 or newer, which the ES2022 target provides.`,
      output: `[ 91, 72, 65, 38 ] [ 72, 38, 91, 65 ]
[ 38, 65, 72, 91 ]
[ 72, 38, 91, 65, 80 ] [ 144, 76, 182, 130, 160 ] false`,
      note: `TypeScript 5.2 (course only, not usable in this site's code): toSorted, toReversed, toSpliced and with arrive in lib.es2023.array.d.ts, so it needs lib es2023 and a runtime that has them (Node 20 does).`
    }
  ]
};

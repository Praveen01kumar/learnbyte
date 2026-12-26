import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Array types: T[], Array<T> and what the compiler infers`,
  level: `beginner`,
  paragraphs: [
    `An array type describes a list whose length is not known in advance and whose items all share one type. You write it by putting square brackets after the item type, so number[] is a list of numbers and string[] is a list of strings. There is a second spelling, Array<number>, which means exactly the same thing. TypeScript treats the two as the same type; there is no difference in what they accept, what they reject, or what they compile to.`,
    `Internally the checker sees an array type as a reference to the generic interface Array<T> that ships in the standard library files (lib.es5.d.ts and friends). When you write studentMarks.push(79), the compiler looks up push on Array<number>, substitutes number for T, and checks your argument against the substituted signature. That is also why the methods you can call depend on your lib setting: the interface is assembled from whichever lib files your target pulls in.`,
    `Because the type only describes the items, it says nothing about how many there are. A number[] can hold zero values or ten thousand. If you need a fixed count with a type for each position, that is a tuple, and we get there in topic 4. For now, think of an array type as a promise about every item that could ever be in the list.`
  ],
  analogy: `Think of a marks register with a printed heading that says "marks out of 100". The register can have two rows or two hundred, but anyone who writes "absent" in the marks column is breaking the heading. The array type is that printed heading: it limits what goes into each row, not how many rows there are.`,
  code: `const studentMarks: number[] = [72, 88, 91, 65];
const attendanceSheet: Array<boolean> = [true, true, false, true];

studentMarks.push(79);
console.log(studentMarks.length, attendanceSheet.length);
console.log(studentMarks[1], attendanceSheet[2]);`,
  wrongCode: `const studentMarks: number[] = [72, 88, 91, 65];
studentMarks.push("absent");`,
  compilerError: `index.ts(2,19): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
  compilerResult: `No errors.`,
  emittedJs: `const studentMarks = [72, 88, 91, 65];
const attendanceSheet = [true, true, false, true];
studentMarks.push(79);
console.log(studentMarks.length, attendanceSheet.length);
console.log(studentMarks[1], attendanceSheet[2]);`,
  output: `5 4
88 false`,
  note: `Nothing about number[] survives compilation. The emitted JavaScript is the same array literal with the annotations stripped, so the check happens once, at compile time, and never at runtime.`,
  mistakes: [
    `Writing string | number[] when you meant a list of strings or numbers. That type is "one string, or an array of numbers". The list type needs parentheses: (string | number)[].`,
    `Assuming an array annotation validates data that arrives at runtime. JSON from a server can still contain a string in your number[]; the annotation is a claim, not a check.`,
    `Using the Array constructor with a single number, as in new Array(5), and expecting a list containing 5. You get five empty slots instead.`
  ],
  edgeCases: [
    `With the lib setting at ES5, methods such as includes, find, flat and at do not exist on the Array interface. The error is TS2550 and it tells you which lib to switch to. Changing target usually changes the default lib.`,
    `Type annotations on a const array do not freeze it. const only stops reassignment of the variable; push, pop and index assignment still work unless the type is readonly.`
  ],
  subsections: [
    {
      heading: `1.1 T[] or Array<T>: same type, different readability`,
      level: `beginner`,
      paragraphs: [
        `Pick whichever spelling reads better in context, and then stay consistent inside one codebase. The bracket form wins for simple item types because it is short: string[], Track[], boolean[]. The generic form wins when the item type is itself long or complicated, such as Array<{ title: string; seconds: number }> or Array<Array<number>>, because the angle brackets keep the inner type visually together.`,
        `The place that bites people is the union. The brackets bind tighter than the pipe, so string | number[] is read as "a string, or an array of numbers". If you want an array whose items can be either, you need (string | number)[] or Array<string | number>. A third type exists too, string[] | number[], which means the whole array is strings or the whole array is numbers, never a mix. That one is stricter than it looks, and it comes with some method-call limitations we will meet in a moment.`,
        `Linters can enforce a style. The typescript-eslint rule array-type, for instance, can require brackets everywhere, generics everywhere, or brackets for simple types and generics for complex ones. The third option, which most teams pick, matches how people naturally write the code anyway.`
      ],
      analogy: `A playlist folder on your phone can be "songs only", "podcasts only", or "a mix of both". Those are three different rules for the folder, and the wording you use for the rule matters: "songs, or podcasts only" and "songs or podcasts in any order" do not mean the same thing.`,
      wrongCode: `const mixedIds: (string | number)[] = ["live-7", 102];

function describeIds(ids: string[] | number[]): string {
  return ids.length + " ids";
}
describeIds(mixedIds);`,
      compilerError: `index.ts(6,13): error TS2345: Argument of type '(string | number)[]' is not assignable to parameter of type 'string[] | number[]'.
  Type '(string | number)[]' is not assignable to type 'string[]'.
    Type 'string | number' is not assignable to type 'string'.
      Type 'number' is not assignable to type 'string'.`,
      code: `const trackTitles: string[] = ["Dawn Chorus", "Night Bus"];
const trackIds: Array<number> = [101, 102];
const mixedIds: (string | number)[] = ["live-7", 102];

function describeIds(ids: string[] | number[]): string {
  return "count " + ids.length + ", first " + ids[0];
}
console.log(describeIds(trackIds), "|", describeIds(["x"]));
console.log(mixedIds, trackTitles.length);`,
      compilerResult: `No errors.`,
      output: `count 2, first 101 | count 1, first x
[ 'live-7', 102 ] 2`,
      note: `On a parameter of type string[] | number[], calling push gives TS2345 "Argument of type 'number' is not assignable to parameter of type 'never'", because the argument has to fit both array types at once. Calling filter on such a union fails with TS2349 until TypeScript 5.2, which made the method calls on unions of arrays work.`
    },
    {
      heading: `1.2 Inference from array literals and the empty array trap`,
      level: `beginner`,
      paragraphs: [
        `When you write an array literal without an annotation, TypeScript looks at every element and builds the item type from them. [72, 88, 91] becomes number[]. [72, "absent", 91] becomes (string | number)[], the union of the element types. You rarely have to write the annotation yourself, and the inferred type is usually exactly what you would have typed.`,
        `The empty array is where inference runs out of information. In an object literal property that has no annotation, [] is given the type never[], which is a list that cannot hold anything at all. That produces the confusing error "Argument of type 'number' is not assignable to parameter of type 'never'" the first time you push into it. The fix is to say what the list will hold: annotate the property, or write [] as number[].`,
        `A plain variable declaration is different. With noImplicitAny on (part of strict), const queue = [] starts life as an "evolving" array. Each push widens the type, and by the time you read the variable, the compiler has tracked all the pushes in that flow and gives you the union of what went in. The trick only works while the compiler can follow the flow. Capture the variable in a closure that runs later and it gives up with TS7034, which the note under the example shows in full.`
      ],
      analogy: `An empty egg tray labelled nothing is useless: nobody knows whether it is for eggs, chocolates or screws. Once you put the first egg in, people guess it is for eggs. A label written on the tray before anything goes in ("eggs only") is the safest option.`,
      wrongCode: `const seatPlan = { taken: [] };
seatPlan.taken.push(12);`,
      compilerError: `index.ts(2,21): error TS2345: Argument of type 'number' is not assignable to parameter of type 'never'.`,
      code: `const marks = [72, 88, 91];
const mixed = [72, "absent", 91];
const nothing = [];
nothing.push(5);
nothing.push("late");

const seatPlan = { taken: [] as number[], reserved: [] as number[] };
seatPlan.taken.push(12);
console.log(typeof marks[0], typeof mixed[1], nothing, seatPlan);`,
      compilerResult: `No errors. marks is number[], mixed is (string | number)[], and nothing is (string | number)[] after the two pushes.`,
      output: `number string [ 5, 'late' ] { taken: [ 12 ], reserved: [] }`,
      note: `The evolving type of const nothing = [] only exists inside one control-flow path. Passing it to a function or reading it inside a callback fixes its type at that point, and if no push came before, you get TS7034 ("Variable 'waitlist' implicitly has type 'any[]' in some locations where its type cannot be determined") followed by TS7005 at the use site.`
    },
    {
      heading: `1.3 Arrays at runtime: length, bad indexes and noUncheckedIndexedAccess`,
      level: `beginner`,
      paragraphs: [
        `A JavaScript array is an object with numeric-looking keys and a special length property. typeof [] is "object", and the reliable test for an array is Array.isArray. The length is not a read-only count; it is a number you can assign to, and setting it smaller deletes the items beyond the new length. TypeScript types length as plain number, so it cannot warn you about that.`,
        `Reading past the end of an array does not throw in JavaScript. marks[10] on a three-item array gives back undefined. TypeScript, by default, still types that expression as number, because it cannot know the length. This is the single most common way an array "lies" in TypeScript code, and it is the reason the compiler option noUncheckedIndexedAccess exists. With it switched on, every index read is typed T | undefined, so you must decide what to do about the missing case before you use the value.`,
        `The flag is not part of strict, which surprises people. Many teams leave it off because it makes loops with a numeric index noisier. A middle path is to keep it off, avoid raw index reads in your own code, and use at(), destructuring with a default, or find, which are all honest about the empty case. The at method (ES2022) always returns T | undefined and accepts negative positions, so marks.at(-1) is the last mark.`
      ],
      analogy: `Ask a hotel front desk for the key to room 900 in a ten-floor building and you will not get a loud alarm, just an empty hand and a shrug. The array behaves like that desk. The compiler flag is a notice on the counter that says "this may come back empty", so you have your answer ready before you ask.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "strict": true,
    "noUncheckedIndexedAccess": true
  }
}`,
      wrongCode: `const marks: number[] = [72, 88, 91];
const firstMark: number = marks[0];`,
      compilerError: `index.ts(2,7): error TS2322: Type 'number | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.`,
      code: `const marks: number[] = [72, 88, 91];
console.log(typeof marks, Array.isArray(marks), marks.length);

const fourth = marks[3];
console.log(fourth);

const firstMark = marks[0] ?? 0;
const lastMark = marks.at(-1);
if (lastMark !== undefined) {
  console.log(firstMark, lastMark.toFixed(1));
}
marks.length = 1;
console.log(marks);`,
      compilerResult: `No errors. With noUncheckedIndexedAccess on, fourth is number | undefined, marks[0] is number | undefined, and marks.at(-1) is number | undefined.`,
      output: `object true 3
undefined
72 91.0
[ 72 ]`,
      note: `Without the flag, the same wrongCode compiles without a complaint and firstMark would be undefined at runtime for an empty list. The compiler error is the flag doing its job.`
    },
    {
      heading: `1.4 readonly arrays and why array covariance is unsound`,
      level: `intermediate`,
      paragraphs: [
        `Adding readonly in front of an array type, as in readonly string[], gives you a view of the list that cannot be changed through that name. The mutating methods (push, pop, splice, sort and friends) are removed from the type, and index assignment is rejected. ReadonlyArray<string> is the same type written the long way. Use it for function parameters that only read the list, because then callers can pass either a mutable or a readonly array.`,
        `The reverse direction is blocked. A readonly string[] cannot be assigned to a plain string[], since the mutable name could be used to change what the readonly name sees. That rule is real and enforced, with the error TS4104. What the compiler does not enforce is the more subtle problem with mutable arrays themselves.`,
        `TypeScript treats array types as covariant: a string[] is accepted wherever a (string | number)[] is expected. That is convenient and makes most code work, but it is not strictly sound. Through the wider name you can push a number into what the original name still thinks is a list of strings. The compiler allows it by design, and you need to remember it when you share one array between two parts of a program. A readonly view of the wider type is the safe way to share.`
      ],
      analogy: `You lend a friend your photo album with a sticker saying "family pictures only". They put a holiday postcard in, because to them it is just "pictures". Next time you open the album, the sticker is a lie. If you had handed over a laminated copy to look at instead, they could not have added anything.`,
      wrongCode: `const fixedSyllabus: readonly string[] = ["maths", "science"];
fixedSyllabus.push("history");`,
      compilerError: `index.ts(2,15): error TS2339: Property 'push' does not exist on type 'readonly string[]'.`,
      code: `const latePlaylist: string[] = ["Dawn Chorus"];
const anyIds: (string | number)[] = latePlaylist;
anyIds.push(404);
console.log(latePlaylist);

const safeView: ReadonlyArray<string | number> = latePlaylist;
console.log(safeView.length);`,
      compilerResult: `No errors. The assignment on line 2 is accepted even though it is unsound; line 6 is the safe way to share.`,
      output: `[ 'Dawn Chorus', 404 ]
2`,
      note: `readonly is a compile-time promise only. The emitted array is a normal array that anybody holding a mutable reference can still change, so it protects against mistakes, not against deliberate tampering. Use Object.freeze when you need real runtime immutability.`
    }
  ]
};

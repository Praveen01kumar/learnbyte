import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Advanced: variadic tuples, variance, sparse arrays and runtime costs`,
  level: `advanced`,
  paragraphs: [
    `Up to now a tuple had a shape written out by hand. Since TypeScript 4.0 you can also build tuple types out of other tuple types by spreading a generic into the brackets: [...A, ...B]. These are called variadic tuple types. They let a function say "I return the first list followed by the second list" in a way the compiler can follow, down to the exact length and the type at each position. Before 4.0, helpers like this needed a pile of overloads.`,
    `The advanced half of arrays is mostly about the places where the neat model of the compiler and the real behaviour of the runtime drift apart. Array types are covariant, so a list of live tracks goes where a list of tracks is wanted, and that is both convenient and slightly unsound. Array.isArray narrows to any[] and does not recognise readonly arrays. A sparse array has holes that the type system does not mention at all. Each of those has a practical workaround, and knowing why they exist makes the workarounds feel less like superstition.`,
    `This topic also covers the runtime view: what V8 does with packed and holey arrays, why very large literal unions slow the compiler down, and how noUncheckedIndexedAccess changes the way you write loops. None of this is needed to write a correct program on day one, but it is what separates "it compiles" from "it behaves".`
  ],
  analogy: `A train timetable shows the carriages in order, and a variadic tuple is like a rule that says "take the carriages of train A, then the carriages of train B, and keep every seat class exactly as it was". Meanwhile the real station sometimes has an empty slot between two carriages that the timetable never mentions, which is what a sparse array is.`,
  wrongCode: `function concat<A extends number[], B extends number[]>(a: [...A], b: [...B]): [...A, ...B] {
  return [...a, ...b];
}
const tooShort: [number, number] = concat([1, 2], [3]);`,
  compilerError: `index.ts(4,7): error TS2322: Type '[1, 2, 3]' is not assignable to type '[number, number]'.
  Source has 3 element(s) but target allows only 2.`,
  code: `type Rgb = [red: number, green: number, blue: number];

function withAlpha<T extends number[]>(colour: [...T], alpha: number): [...T, number] {
  return [...colour, alpha];
}
function concat<A extends number[], B extends number[]>(a: [...A], b: [...B]): [...A, ...B] {
  return [...a, ...b];
}

const rgb: Rgb = [255, 128, 0];
const rgba = withAlpha(rgb, 0.5);
const merged = concat([1, 2], [3]);
const checked: [number, number, number, number] = rgba;
console.log(rgba, rgba.length, merged, checked.length);`,
  compilerResult: `No errors. rgba is [red: number, green: number, blue: number, number], and merged is [1, 2, 3].`,
  output: `[ 255, 128, 0, 0.5 ] 4 [ 1, 2, 3 ] 4`,
  note: `Variadic tuples need a constraint such as T extends number[] (or the readonly form). The error message prints [1, 2, 3] because the constraint tells the compiler to keep the literal types it saw in the call.`,
  mistakes: [
    `Treating array covariance as a guarantee. Sharing one mutable string[] between two parts of a program, where one sees it as (string | number)[], is how unexpected values appear in your data.`,
    `Using Array.isArray to separate a string from a readonly string[]. It does not exclude the readonly array in the false branch.`,
    `Pre-sizing with new Array(n) and then filling the slots later. You get a holey array that stays holey for the rest of its life.`
  ],
  edgeCases: [
    `V8 tracks an "elements kind" for each array. A list of small integers is stored as packed small integers; adding a hole (new Array(5), delete arr[1], or writing far past the end) moves it to a holey kind, and it never goes back. Holey arrays are still fast, but they add a check for the hole on every read.`,
    `A huge union of literals is slow for the compiler, not for the runtime. A type like 0 | 1 | 2 | ... up to thousands of members makes every comparison and assignment check expensive. Prefer number with a runtime check, or a branded type, for large ranges.`,
    `Very long tuples are not free either. The compiler represents each position as a separate type, so tuple types with thousands of members, or recursive types that build them, slow down the checker and can hit its recursion limits.`
  ],
  subsections: [
    {
      heading: `6.1 Using tuple length as a safety measure`,
      level: `advanced`,
      paragraphs: [
        `A tuple's length is part of its type, and that makes it useful as a checkpoint. A function that takes Row4, four seats and exactly four, rejects a call with two seats at compile time, and that error disappears only when the caller supplies a value that really has four items. For data coming from outside, like a scan of a row of seats, you cannot know the length at compile time. A type guard fills the gap: isRow4 checks the length at runtime, and after it returns true the compiler treats the array as a tuple.`,
        `You can also read the length as a type. T["length"] on a tuple type gives the literal number of items, which is why (typeof weekdays)["length"] is 5 for a five-item as const array. Type-level arithmetic with these numbers is possible, but it gets complicated quickly and is best left to libraries. Reading the length as a type, and using it to keep a count in sync with a list, is the light touch most programs need.`,
        `Be honest with the guard. The compiler believes whatever the type predicate claims, so isRow4 must really verify the length, and it should not be reused for a different shape. A guard that says true for every array turns the whole tuple check into decoration.`
      ],
      analogy: `A parking bay marked for exactly four cars has a barrier arm at the entrance. The arm does not know what is going on inside the lot, but it only lets in a group that has been counted as four at the gate. The guard function is the person counting at the gate.`,
      wrongCode: `type Seat = "free" | "taken";
type Row4 = [Seat, Seat, Seat, Seat];
function countTaken(row: Row4): number {
  return row.length;
}
countTaken(["free", "taken"]);`,
      compilerError: `index.ts(6,12): error TS2345: Argument of type '["free", "taken"]' is not assignable to parameter of type 'Row4'.
  Source has 2 element(s) but target requires 4.`,
      code: `type Seat = "free" | "taken";
type Row4 = [Seat, Seat, Seat, Seat];
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri"] as const;
type SchoolDays = (typeof weekdays)["length"];

function countTaken(row: Row4): number {
  return row.filter(s => s === "taken").length;
}
function isRow4(seats: Seat[]): seats is Row4 {
  return seats.length === 4;
}

const dayCount: SchoolDays = 5;
const scanned: Seat[] = ["free", "taken", "taken", "free"];
if (isRow4(scanned)) {
  console.log(countTaken(scanned), dayCount);
}
console.log(countTaken(["taken", "taken", "taken", "free"]));`,
      compilerResult: `No errors. SchoolDays is the literal type 5; inside the if, scanned is narrowed to Row4.`,
      output: `2 5
3`,
      note: `Writing dayCount: SchoolDays = 6 is an error. If the weekdays array ever grows, the compiler shows you every place that still hard-codes the old count.`
    },
    {
      heading: `6.2 Covariance, contravariance and readonly arrays`,
      level: `advanced`,
      paragraphs: [
        `Variance describes how subtype relationships carry over to container types. A LiveTrack is a kind of Track. For a readonly array this carries straight through: a readonly LiveTrack[] can be used wherever a readonly Track[] is expected, because the receiver can only read tracks and every live track is a track. That direction is called covariance, and for a readonly array it is perfectly safe.`,
        `Function parameters run the other way. A function that accepts a readonly Track[] can be used where a function accepting a readonly LiveTrack[] is expected, because it can handle anything that the caller might give it. That direction is contravariance. The reverse, a handler that needs live tracks used where plain tracks may be passed in, is unsafe, and with strictFunctionTypes (part of strict) the compiler rejects it. The error message walks you through the parameter comparison, ending with the missing venue property.`,
        `Mutable arrays are where the model leaks. The Array<T> interface declares its methods with method syntax, and methods are compared bivariantly, in both directions, to keep common code compiling. That is why a LiveTrack[] is accepted as a Track[] even though a Track[] would let you push a plain Track into it. The practical rule is to type your read-only parameters as readonly arrays, so the unsound case never comes up.`
      ],
      analogy: `A cafe says "we serve any hot drink". A customer who ordered a latte is happy with a cafe that serves any hot drink, since a latte is a hot drink. A cafe that only serves lattes cannot stand in for the general one when the customer may ask for tea. The direction matters, and it flips when you move from what you give to what you accept.`,
      wrongCode: `interface Track {
  title: string;
}
interface LiveTrack extends Track {
  venue: string;
}
function printVenues(list: readonly LiveTrack[]): void {
  console.log(list.map(t => t.venue));
}
const handler: (list: readonly Track[]) => void = printVenues;`,
      compilerError: `index.ts(10,7): error TS2322: Type '(list: readonly LiveTrack[]) => void' is not assignable to type '(list: readonly Track[]) => void'.
  Types of parameters 'list' and 'list' are incompatible.
    Type 'readonly Track[]' is not assignable to type 'readonly LiveTrack[]'.
      Property 'venue' is missing in type 'Track' but required in type 'LiveTrack'.`,
      code: `interface Track {
  title: string;
}
interface LiveTrack extends Track {
  venue: string;
}

const gigs: LiveTrack[] = [{ title: "Night Bus", venue: "Hall 3" }];
const asTracks: readonly Track[] = gigs;

function printTitles(list: readonly Track[]): void {
  console.log(list.map(t => t.title));
}
const handler: (list: readonly LiveTrack[]) => void = printTitles;
printTitles(asTracks);
handler(gigs);`,
      compilerResult: `No errors. The widening on line 9 is covariance; assigning printTitles to the handler type is contravariance.`,
      output: `[ 'Night Bus' ]
[ 'Night Bus' ]`,
      note: `Method-style declarations are bivariant even under strictFunctionTypes, while property-style function members are checked strictly. That is why a callback stored in a field is stricter than a method of the same shape.`
    },
    {
      heading: `6.3 Array.isArray, readonly arrays and unknown[] versus any[]`,
      level: `advanced`,
      paragraphs: [
        `Array.isArray is declared as (arg: any) => arg is any[]. In the true branch, your variable can end up as any[] (when no member of the union is a mutable array) and every item read from it is any, which switches off checking for the rest of that branch. In the false branch the compiler removes the arrays from the union, except that it does not recognise a readonly array as an array. A parameter typed string | readonly string[] therefore keeps readonly string[] in the false branch, which is the opposite of what you meant.`,
        `The workaround is to test the other way round. typeof value === "string" narrows cleanly in both branches, and whatever is left in the other branch is the readonly array. When you must use Array.isArray, assign the result to a local with a precise type, or write your own guard such as (v): v is readonly string[] => Array.isArray(v). A heads-up about names: any and unknown get their own lesson next, and are used here only to contrast the two array types.`,
        `any[] and unknown[] differ in what you may do with the items. Everything is allowed on an any item, whether it is real or not. An unknown item has to be checked first, so unknown[] is the right type for data you have just parsed, such as the result of JSON.parse. Narrow it with typeof checks or a type predicate in filter, and the rest of the code can stay fully typed.`
      ],
      analogy: `Two delivery trays at a bakery counter. One tray is labelled "anything", so staff grab items from it without looking and sometimes bite into something odd. The other tray is labelled "unchecked": staff must look at each item before handing it on. The second tray is slower, and nobody gets a surprise.`,
      wrongCode: `function firstTitle(value: string | readonly string[]): string {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}`,
      compilerError: `index.ts(5,3): error TS2322: Type 'string | readonly string[]' is not assignable to type 'string'.
  Type 'readonly string[]' is not assignable to type 'string'.`,
      code: `// any and unknown get their own lesson; unknown[] is used here only to contrast it with any[].
function firstTitle(value: string | readonly string[]): string {
  if (typeof value === "string") return value;
  return value[0] ?? "(empty)";
}

const decoded: unknown[] = JSON.parse('["Night Bus", 212]');
const titles = decoded.filter((x): x is string => typeof x === "string");
console.log(firstTitle("Solo"), firstTitle(titles), firstTitle([]), decoded.length);`,
      compilerResult: `No errors. titles is string[]; the string and the readonly string[] cases are told apart by typeof.`,
      output: `Solo Night Bus (empty) 2`,
      note: `This is a limitation of the isArray signature in the library files, not something a tsconfig flag changes. Prefer typeof checks, or your own guard, when readonly arrays are part of the union.`
    },
    {
      heading: `6.4 Holes, sparse arrays and noUncheckedIndexedAccess in loops`,
      level: `advanced`,
      paragraphs: [
        `A sparse array has holes: indexes inside the length that have no property at all. new Array(3) makes one, writing register[2] on an empty array makes one, and so does the literal [true, , false]. A hole is different from an item whose value is undefined. The in operator tells them apart, 1 in register is false for a hole, and several methods skip holes while others visit them as undefined.`,
        `Loops are where the difference shows. forEach, map and filter skip holes. A for...of loop, the spread operator and Array.from visit every index and give you undefined for the hole. An index loop with register[i] reads undefined too. If a program mixes the styles, two loops over the same array report different counts, which is the kind of bug that only appears with real data.`,
        `The type system says nothing about holes: new Array<boolean>(3) is typed boolean[]. This is the case noUncheckedIndexedAccess was made for. With the flag on, register[1] is boolean | undefined, which matches reality. Index loops then need a fallback with ?? or a check, while for...of loops need no fallback, although holes can still leak through them, as the note below shows. If the extra checks feel heavy, keep the flag on and prefer for...of, entries() and at().`
      ],
      analogy: `A seating plan on the wall with some chairs removed. Counting the chairs by walking along the row and ticking only the chairs you touch gives a different number from reading the plan's printed seat numbers, since the numbers still include the gaps.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "strict": true,
    "noUncheckedIndexedAccess": true
  }
}`,
      wrongCode: `const register = new Array<boolean>(3);
register[0] = true;
const second: boolean = register[1];`,
      compilerError: `index.ts(3,7): error TS2322: Type 'boolean | undefined' is not assignable to type 'boolean'.
  Type 'undefined' is not assignable to type 'boolean'.`,
      code: `const register = new Array<boolean>(3);
register[0] = true;
register[2] = false;
console.log(1 in register, register.length);

register.forEach((present, day) => console.log("forEach", day, present));
for (const present of register) {
  console.log("for...of", present);
}

const second = register[1];
const secondOrDefault: boolean = register[1] ?? false;
console.log(second, secondOrDefault);`,
      compilerResult: `No errors, with noUncheckedIndexedAccess on. register is boolean[], and register[1] is boolean | undefined.`,
      output: `false 3
forEach 0 true
forEach 2 false
for...of true
for...of undefined
for...of false
undefined false`,
      note: `for...of on an array typed boolean[] gives you boolean even when the array has holes, because the flag only affects index reads. So the loop value is where holes can still leak through unmarked.`
    }
  ]
};

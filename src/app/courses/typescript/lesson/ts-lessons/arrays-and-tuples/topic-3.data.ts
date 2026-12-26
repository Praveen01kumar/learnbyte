import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Arrays of objects, unions and nested arrays`,
  level: `intermediate`,
  paragraphs: [
    `Real data is rarely a list of bare numbers. You will mostly handle lists of records: students with marks, playlist entries with a duration, seats with a state. The array type does not change, only the item type does. Student[] is an array whose every item has the shape of Student, and the compiler checks each object literal you put into it for missing and misspelled properties.`,
    `The same idea stretches to lists whose items come in several shapes (an array of a union) and to lists of lists (a grid). For a union, the checker only lets you touch the properties that every member has until you narrow, usually by checking a discriminant field. For a grid, number[][] is simply "an array whose items are number[]", and index reads chain, so grid[1][2] gives you a number.`,
    `None of this adds new syntax. What it adds is a set of habits: describe the record once with an interface or alias, give the array that name, and let inference carry the types into every map, filter and reduce callback. When a callback parameter shows up as any, it usually means the array itself was never given a proper type.`
  ],
  analogy: `A school office keeps a drawer of student cards. Every card has the same printed boxes: name, marks, present or absent. Handing over a card with the marks box left blank gets bounced back at the counter, and that bounce is the compiler complaining about a missing property.`,
  wrongCode: `interface Student {
  name: string;
  marks: number[];
  present: boolean;
}
const classList: Student[] = [
  { name: "Asha", marks: [72, 88], present: true },
  { name: "Bilal", present: false },
];`,
  compilerError: `index.ts(8,3): error TS2741: Property 'marks' is missing in type '{ name: string; present: false; }' but required in type 'Student'.`,
  code: `interface Student {
  name: string;
  marks: number[];
  present: boolean;
}

const classList: Student[] = [
  { name: "Asha", marks: [72, 88], present: true },
  { name: "Bilal", marks: [65, 59, 91], present: false },
];
const averages = classList.map(s => s.marks.reduce((a, m) => a + m, 0) / s.marks.length);
console.log(averages);
console.log(classList.filter(s => s.present).map(s => s.name));`,
  compilerResult: `No errors. averages is number[]; the callback parameter s is inferred as Student.`,
  output: `[ 80, 71.66666666666667 ]
[ 'Asha' ]`,
  note: `Interfaces and type aliases both work as the item type. Because the object type is checked structurally, any object with those three properties is accepted, whether or not it was created for the Student type.`,
  mistakes: [
    `Writing an array of objects with the inline type { name: string; marks: number[] }[] in ten different places. Name the shape once.`,
    `Assuming the same-shaped object literal is checked for typos when it is first assigned to a variable. Excess property checks only run on fresh object literals assigned directly to a typed target.`,
    `Using new Array(3).fill([]) to build rows. Every row is the same object, so writing into one row changes all of them.`
  ],
  edgeCases: [
    `A Record<string, Student[]> says every string key has a list. Reading a key that was never set gives undefined at runtime while the type says Student[]. noUncheckedIndexedAccess catches this for records too.`,
    `Object.groupBy and Map.groupBy are ES2024 library features. TypeScript 5.4 added their types (course only, not usable on this site's 5.0.4); until you can rely on them, a loop with ??= is a perfectly good way to group.`
  ],
  subsections: [
    {
      heading: `3.1 Arrays whose items are a union`,
      level: `intermediate`,
      paragraphs: [
        `A playlist that mixes songs and podcast episodes is a list of two different object shapes. You type it as PlaylistItem[], where PlaylistItem is a union of the two shapes. Each shape carries a literal tag, here a kind field, so the compiler can tell them apart. This pattern is called a discriminated union.`,
        `Reading from such an array is the tricky part. evening[0] has the union type, so you can only use the fields that both shapes share. To read seconds you have to prove first that the item is a song, either with an if on the kind field or with a type predicate inside filter, which then returns Song[] instead of PlaylistItem[].`,
        `The kind field does double duty. It is data at runtime, so you can store the list in JSON and read it back, and it is a tag at compile time, so the narrowing works. Without a tag, you would be left with in checks or hand-written guards.`
      ],
      analogy: `A bag of mixed sweets, some wrapped in red paper and some in blue. You cannot ask "how many calories?" of a random sweet without looking at the wrapper first, because red ones list calories and blue ones list sugar-free status. The wrapper colour is the kind tag.`,
      wrongCode: `type Song = { kind: "song"; title: string; seconds: number };
type Podcast = { kind: "podcast"; title: string; episode: number };
type PlaylistItem = Song | Podcast;

const evening: PlaylistItem[] = [{ kind: "song", title: "Night Bus", seconds: 212 }];
const first = evening[0];
console.log(first.seconds);`,
      compilerError: `index.ts(7,19): error TS2339: Property 'seconds' does not exist on type 'PlaylistItem'.
  Property 'seconds' does not exist on type 'Podcast'.`,
      code: `type Song = { kind: "song"; title: string; seconds: number };
type Podcast = { kind: "podcast"; title: string; episode: number };
type PlaylistItem = Song | Podcast;

const evening: PlaylistItem[] = [
  { kind: "song", title: "Night Bus", seconds: 212 },
  { kind: "podcast", title: "Slow Mornings", episode: 14 },
  { kind: "song", title: "Paper Boats", seconds: 187 },
];

const songs = evening.filter((item): item is Song => item.kind === "song");
const songSeconds = songs.reduce((sum, s) => sum + s.seconds, 0);
const labels = evening.map(item =>
  item.kind === "song" ? item.title + " (" + item.seconds + "s)" : item.title + " #" + item.episode
);
console.log(songSeconds);
console.log(labels);`,
      compilerResult: `No errors. songs is Song[]; inside the ternary, item is narrowed to Song and then to Podcast.`,
      output: `399
[ 'Night Bus (212s)', 'Slow Mornings #14', 'Paper Boats (187s)' ]`,
      note: `Do not write the array type as Song[] | Podcast[] when the items are mixed. That means "all songs or all podcasts", and a list with both fails to compile.`
    },
    {
      heading: `3.2 Two-dimensional grids and jagged arrays`,
      level: `intermediate`,
      paragraphs: [
        `A seat map for a hall is a list of rows, and each row is a list of seats, so the type is Seat[][]. Reading hall[1][2] first picks the row and then the seat. Writing works the same way, and the compiler checks the value you assign against the seat type, which is why a union of string literals makes a good seat state.`,
        `Rows do not need to have the same length. A balcony with three seats in one row and five in the next is a jagged array, and the type is still Seat[][]. The type cannot enforce a rectangle. If you need exactly four seats in every row, that is a length rule for runtime code, or for a tuple type if the sizes are small.`,
        `Building a fresh grid is the part that most often goes wrong at runtime. Array.from with a length object and a mapper function runs the mapper once per row, so every row gets its own inner array. The shortcut new Array(3).fill(new Array(4).fill("free")) fills every row slot with the same inner array, and one seat booking marks the whole column.`
      ],
      analogy: `A cinema seating chart on the ticket counter wall is a grid: rows A to C, seats 1 to 4. Pinning one printed row sheet three times on the wall, instead of printing three sheets, means a pen mark on row B shows up on rows A and C as well.`,
      wrongCode: `type Seat = "free" | "taken";
const hall: Seat[][] = [["free", "free"], ["free", "free"]];
hall[1][0] = "reserved";`,
      compilerError: `index.ts(3,1): error TS2322: Type '"reserved"' is not assignable to type 'Seat'.`,
      code: `type Seat = "free" | "taken";
const rowCount = 3;
const seatsPerRow = 4;

const hall: Seat[][] = Array.from({ length: rowCount }, () =>
  Array.from({ length: seatsPerRow }, (): Seat => "free")
);
hall[1][2] = "taken";

const balcony: Seat[][] = [["free"], ["free", "taken", "free"], []];
const takenCount = hall.flat().filter(s => s === "taken").length;
console.log(hall.map(row => row.map(s => (s === "free" ? "." : "X")).join("")));
console.log(takenCount, balcony.map(r => r.length));`,
      compilerResult: `No errors. hall is Seat[][] and hall.flat() is Seat[].`,
      output: `[ '....', '..X.', '....' ]
1 [ 1, 3, 0 ]`,
      note: `The annotation (): Seat => "free" matters. Without it, the mapper returns string, and Array.from would produce string[][], which does not fit Seat[][].`
    },
    {
      heading: `3.3 Destructuring, rest elements and spread in calls`,
      level: `intermediate`,
      paragraphs: [
        `Array destructuring pulls items out by position. In const [first, second, ...others] = marks, the first two names are typed as number, and others is a number[] holding whatever was left. A default value, as in [best = 0], gives you a number even if the array turned out to be empty, which is a tidy way to deal with the undefined case at the point of use.`,
        `Spread is the opposite move: it unpacks an array into separate arguments or into a new array literal. Spreading into a call has one catch. If the function declares fixed parameters, the compiler wants to be sure the array has enough items, and a plain number[] could be empty. That is the error code TS2556. A function with a rest parameter, (...scores: number[]), accepts any amount and fixes it.`,
        `Math.max(...marks) works for the same reason, because max is declared with a rest parameter. A very large array can still blow the call stack when spread, so avoid Math.max(...hugeArray) for arrays with tens of thousands of entries and use a reduce instead.`
      ],
      analogy: `Dealing cards from a deck: the first two go to named players, and the rest stay in a pile on the table. Handing the whole deck to a game that needs exactly two cards is a problem, since the dealer cannot be sure the deck is not empty.`,
      wrongCode: `function addTwoMarks(a: number, b: number): number {
  return a + b;
}
const marks = [72, 88];
addTwoMarks(...marks);`,
      compilerError: `index.ts(5,13): error TS2556: A spread argument must either have a tuple type or be passed to a rest parameter.`,
      code: `const marks = [72, 88, 91, 65];
const [first, second, ...others] = marks;
const [best = 0] = [...marks].sort((a, b) => b - a);

function classAverage(...scores: number[]): number {
  return scores.reduce((sum, s) => sum + s, 0) / scores.length;
}
console.log(first, second, others);
console.log(best, classAverage(...marks), classAverage(60, 70));
console.log(Math.max(...marks));`,
      compilerResult: `No errors. first and second are number, others is number[].`,
      output: `72 88 [ 91, 65 ]
91 79 65
91`,
      note: `Without noUncheckedIndexedAccess, destructuring from an array never adds undefined to the types, even when the array is empty. With the flag on, first and second become number | undefined.`
    },
    {
      heading: `3.4 Sorting, grouping and updating without mutation`,
      level: `intermediate`,
      paragraphs: [
        `sort wants a comparator that returns a number: negative when a goes first, positive when b goes first, zero for a tie. The type is (a: T, b: T) => number, and the compiler rejects a comparator that returns a boolean. It is a common slip for people coming from other languages. The fix is subtraction for numbers (a.total - b.total) or localeCompare for strings.`,
        `Grouping is a loop that fills a Record<string, T[]>. The expression (byHouse[key] ??= []).push(item) creates the list the first time a key is seen and then pushes into it. If you know the keys, a record with a literal union as the key type, such as Record<"red" | "blue", ExamResult[]>, makes the compiler check that you have not forgotten a house.`,
        `Updating a list without changing it is a matter of building new arrays: [...results, extra] to add, results.filter(...) to remove, results.map(r => (r.student === "Asha" ? { ...r, total: 170 } : r)) to replace one entry. The old list is still there, which is exactly what you want when several parts of a program hold a reference to it. TypeScript 5.2 adds typings for the ES2023 with method (course only), which replaces a single index in a copy.`
      ],
      analogy: `A teacher ranking exam results writes the ranking on a fresh sheet instead of crossing out the original markbook, so the original order by roll number stays intact for the next person. Grouping is sorting the pile of papers into one tray per house.`,
      wrongCode: `interface ExamResult {
  student: string;
  total: number;
}
const results: ExamResult[] = [{ student: "Asha", total: 160 }, { student: "Bilal", total: 215 }];
results.sort((a, b) => a.total < b.total);`,
      compilerError: `index.ts(6,14): error TS2345: Argument of type '(a: ExamResult, b: ExamResult) => boolean' is not assignable to parameter of type '(a: ExamResult, b: ExamResult) => number'.
  Type 'boolean' is not assignable to type 'number'.`,
      code: `interface ExamResult {
  student: string;
  total: number;
  house: "red" | "blue";
}
const results: ExamResult[] = [
  { student: "Asha", total: 160, house: "red" },
  { student: "Bilal", total: 215, house: "blue" },
  { student: "Chen", total: 190, house: "red" },
];

const ranked = [...results].sort((a, b) => b.total - a.total);
const byHouse: Record<string, ExamResult[]> = {};
for (const r of results) {
  (byHouse[r.house] ??= []).push(r);
}
const corrected = results.map(r => (r.student === "Asha" ? { ...r, total: 170 } : r));
const withNew = [...results, { student: "Dev", total: 150, house: "blue" as const }];
console.log(ranked.map(r => r.student), Object.keys(byHouse));
console.log(results[0].total, corrected[0].total, withNew.length);`,
      compilerResult: `No errors. ranked is ExamResult[]; the original results array is untouched.`,
      output: `[ 'Bilal', 'Chen', 'Asha' ] [ 'red', 'blue' ]
160 170 4`,
      note: `The as const on "blue" keeps the literal type so the new object still fits ExamResult. Without it, house widens to string in the new object, and withNew could no longer be passed anywhere that expects ExamResult[].`
    }
  ]
};

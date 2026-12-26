import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Tuples in practice: return values, entries, parameters and lookup tables`,
  level: `intermediate`,
  paragraphs: [
    `Tuples earn their place in a handful of everyday situations, and knowing them saves you from reaching for a tuple where an object would be better. The classic case is a function that needs to hand back two or three values without inventing a name for the bundle: a parsed value together with an error, a current value together with its setter, a key together with its value. Callers destructure the result straight into variables with names that suit them.`,
    `The standard library already uses tuples this way. Object.entries gives you [string, T][], Map iteration produces [K, V] pairs, and Parameters<typeof fn> hands back the argument list of a function as a tuple type. Once you recognise the pattern you will see it in framework APIs too, for example hooks that return a [value, setValue] pair.`,
    `As a rule of thumb: if there are two or three values and the position makes the meaning obvious, a tuple is neat. If there are more than three, or if a reader will wonder which one is which, use an object. The running example here is a class mark sheet arriving as comma-separated text.`
  ],
  analogy: `A cashier hands you a receipt strip with the total first and the change second. You do not need headings printed on it, since the order is the same on every receipt. A restaurant bill with eleven numbers on it, though, needs labels, or you will never find the tip line.`,
  wrongCode: `function parseMarkRow(line: string) {
  const parts = line.split(",");
  return [parts[0], Number(parts[1])];
}
const [student, maths] = parseMarkRow("Asha, 72");
console.log(maths.toFixed(1));`,
  compilerError: `index.ts(6,19): error TS2339: Property 'toFixed' does not exist on type 'string | number'.
  Property 'toFixed' does not exist on type 'string'.`,
  code: `type MarkRow = [student: string, maths: number, science: number];

function parseMarkRow(line: string): MarkRow | null {
  const parts = line.split(",");
  if (parts.length !== 3) return null;
  const maths = Number(parts[1]);
  const science = Number(parts[2]);
  if (Number.isNaN(maths) || Number.isNaN(science)) return null;
  return [parts[0].trim(), maths, science];
}

const rows = ["Asha, 72, 88", "Bilal, 65", "Chen, 91, ninety"].map(parseMarkRow);
console.log(rows);
const good = parseMarkRow("Dev, 70, 81");
if (good) {
  const [who, maths, science] = good;
  console.log(who, maths + science);
}`,
  compilerResult: `No errors. rows is (MarkRow | null)[]; after the if, good is narrowed to MarkRow.`,
  output: `[ [ 'Asha', 72, 88 ], null, null ]
Dev 151`,
  note: `Without the return annotation, the array literal in the wrongCode is inferred as (string | number)[], which is why the destructured values come out as the union. Always annotate a function that returns a tuple.`,
  mistakes: [
    `Returning an array literal from a function and expecting the caller to see a tuple. The return type must be annotated, or the literal written with as const.`,
    `Making a tuple with five or six members. Past three, the call sites become guesswork and an object is better.`,
    `Writing Object.entries(record) and expecting the key to keep a literal union type. The key is string.`
  ],
  edgeCases: [
    `Object.entries needs lib ES2017 or later. Iterating a Map with for...of needs target ES2015, or downlevelIteration when you compile to ES5.`,
    `A tuple return allocates a new small array on each call. That is cheap in practice, but in a very hot loop that runs millions of times, a function that writes into an existing object avoids the allocation.`
  ],
  subsections: [
    {
      heading: `5.1 Multiple return values, Object.entries and Map entries`,
      level: `intermediate`,
      paragraphs: [
        `A function that returns two things, say the current track and a way to move to the next one, can return a tuple. The caller then names the pieces: const [currentTrack, nextTrack] = createTrackCursor(3). If the return type is not written down, the compiler infers an array of the union of the element types, and every destructured name ends up with the whole union. That is the surprise behind the error in the example below.`,
        `Object.entries(attendance) gives you an array of [string, number] pairs, which is why destructuring in a for...of loop works so nicely: for (const [title, seconds] of lengths). A Map iterated with for...of yields the same shape of pair. Because each pair is a tuple, the first name is typed as the key and the second as the value without any annotation from you.`,
        `One caution: Object.entries widens the key to string even when the object has known property names, because an object may have more keys at runtime than its type lists. If you need the literal keys, cast carefully or keep the data in a typed Record and iterate over a known list of keys instead.`
      ],
      analogy: `A lift display that shows the floor number and, next to it, the arrow button to go up. The two always come as a set. If the display showed a random mix of "numbers or buttons" in one list, you would have to test each item before pressing it, which is what the union type forces you to do.`,
      wrongCode: `function createTrackCursor(trackCount: number) {
  let position = 0;
  const advance = (): void => {
    position = (position + 1) % trackCount;
  };
  return [position, advance];
}
const [current, advance] = createTrackCursor(3);
advance();`,
      compilerError: `index.ts(9,1): error TS2349: This expression is not callable.
  Not all constituents of type 'number | (() => void)' are callable.
    Type 'number' has no call signatures.`,
      code: `function createTrackCursor(trackCount: number): [() => number, () => void] {
  let position = 0;
  const advance = (): void => {
    position = (position + 1) % trackCount;
  };
  return [() => position, advance];
}
const [currentTrack, nextTrack] = createTrackCursor(3);
nextTrack();
nextTrack();
nextTrack();
nextTrack();
console.log(currentTrack());

const attendance = { Asha: 18, Bilal: 15, Chen: 20 };
const best = Object.entries(attendance).reduce((a, b) => (b[1] > a[1] ? b : a));
const lengths = new Map<string, number>([["Night Bus", 212], ["Paper Boats", 187]]);
for (const [title, seconds] of lengths) {
  console.log(title, seconds);
}
console.log(best);`,
      compilerResult: `No errors. Object.entries(attendance) is [string, number][], and title and seconds are string and number.`,
      output: `1
Night Bus 212
Paper Boats 187
[ 'Chen', 20 ]`,
      note: `In the wrongCode the first declared name, current, has the type number | (() => void), and so does advance. That is why the call fails: the compiler cannot promise the value is a function.`
    },
    {
      heading: `5.2 Parameters<typeof fn> and rest parameters typed with tuples`,
      level: `intermediate`,
      paragraphs: [
        `The utility type Parameters<T> takes a function type and gives you its parameter list as a tuple. For a function mixColour(red, green, blue, alpha = 1), Parameters<typeof mixColour> is [red: number, green: number, blue: number, alpha?: number]. You can store a ready-made argument list in a variable of that type and spread it into the call later, and the compiler checks the contents against the function that will receive them.`,
        `Going the other way works too. A rest parameter can have a tuple type, ...entry: [student: string, present: boolean], and callers then write the call as if the function had two ordinary parameters. The difference is that the argument list can be stored and passed around as one tuple value. If you forget an argument the error is the familiar TS2554, "Expected 3 arguments, but got 2".`,
        `This is how wrappers such as debounce, retry or logging helpers keep the argument types of the function they wrap. They declare a generic parameter A extends unknown[] and use ...args: A, which is the same mechanism with a generic tuple. We will use a smaller, concrete version of that idea in topic 6.`
      ],
      analogy: `A takeaway order slip: it lists the dish, the spice level and the quantity, in a fixed order. You can hand that slip to the counter now or keep it in your pocket and hand it over later. Either way, the kitchen reads the same three fields in the same places, and a slip that is missing one fails at the counter.`,
      wrongCode: `function logRegister(day: string, ...entry: [student: string, present: boolean]): void {
  console.log(day, entry[0], entry[1]);
}
logRegister("Mon", "Asha");`,
      compilerError: `index.ts(4,1): error TS2554: Expected 3 arguments, but got 2.`,
      code: `function mixColour(red: number, green: number, blue: number, alpha = 1): string {
  return "rgba(" + red + "," + green + "," + blue + "," + alpha + ")";
}
type MixArgs = Parameters<typeof mixColour>;
const sunset: MixArgs = [250, 120, 40];
console.log(mixColour(...sunset));

function logRegister(day: string, ...entry: [student: string, present: boolean]): void {
  console.log(day, entry[0], entry[1]);
}
logRegister("Mon", "Asha", true);
const absentee: Parameters<typeof logRegister> = ["Tue", "Bilal", false];
logRegister(...absentee);
console.log(absentee.length);`,
      compilerResult: `No errors. MixArgs is [red: number, green: number, blue: number, alpha?: number]; spreading a tuple into the call is allowed.`,
      output: `rgba(250,120,40,1)
Mon Asha true
Tue Bilal false
3`,
      note: `Spreading works here only because the source has a tuple type. Spreading a plain number[] into a function with fixed parameters gives the TS2556 error from topic 3.`
    },
    {
      heading: `5.3 Named members and the tuple versus object decision`,
      level: `intermediate`,
      paragraphs: [
        `Named members cost nothing and help a lot. In [row: string, seat: number, taken: boolean], the editor shows the names as you type a call or hover a variable. The labels are optional, but all-or-nothing: if you label one element, label them all, or the compiler reports TS5084. The labels are not property names, so you cannot read seat from the value; you still use an index or a destructuring pattern.`,
        `The choice between a tuple and an object comes down to who reads the code. A tuple is shorter, serialises smaller and destructures in one line. An object is self-describing, tolerates adding a new field without breaking anybody, and lets callers pick only the fields they care about. If you are adding a fourth value to a tuple, or if the type will travel across files or a network boundary, switch to an object.`,
        `JSON shows the difference. A tuple becomes ["B",7,false] with no hint what the numbers mean, and an object becomes {"row":"B","seat":7,"taken":false}, which a person can read without the source. Both are valid choices; the object is the better citizen once the data leaves your own function.`
      ],
      analogy: `A train ticket with "B 7 window" printed in the boxes is quick to read for the conductor who knows the layout. A guest who has never seen it would prefer a ticket that says "Coach B, seat 7, window". Same information, different readers.`,
      wrongCode: `type Row = [name: string, number];`,
      compilerError: `index.ts(1,27): error TS5084: Tuple members must all have names or all not have names.`,
      code: `type SeatTuple = [row: string, seat: number, taken: boolean];
type SeatRecord = { row: string; seat: number; taken: boolean };

const asTuple: SeatTuple = ["B", 7, false];
const asObject: SeatRecord = { row: "B", seat: 7, taken: false };

function labelFromTuple([row, seat]: SeatTuple): string {
  return row + seat;
}
function labelFromObject({ row, seat }: SeatRecord): string {
  return row + seat;
}
console.log(labelFromTuple(asTuple), labelFromObject(asObject));
console.log(JSON.stringify(asTuple), JSON.stringify(asObject));`,
      compilerResult: `No errors.`,
      output: `B7 B7
["B",7,false] {"row":"B","seat":7,"taken":false}`,
      note: `A good test: if you would be tempted to write a comment explaining what the third item means, make it an object.`
    },
    {
      heading: `5.4 as const arrays, derived unions and lookup tables`,
      level: `intermediate`,
      paragraphs: [
        `Writing ["red", "green", "blue"] as const gives a readonly tuple whose items are the exact string literals. From that single array you can derive a union type with (typeof shades)[number], which means "the type you get by indexing the tuple with any number". Now the list of allowed values lives in one place, used at runtime for loops and checks and at compile time as a type. Without as const, the same expression would give you plain string.`,
        `A readonly tuple also works as a small lookup table. Index a colour tuple with a number literal union, and the compiler knows the result is a number. A Record<Shade, 0 | 1 | 2> keeps the mapping from name to position in sync with the union, and if you add a fourth shade to the array without updating the record, the record becomes a compile error.`,
        `includes on a readonly tuple of literals has the same strictness as it had in topic 2: you cannot pass in an arbitrary string. A small type guard function that widens the array to readonly string[] for the check and narrows the input to Shade on the way out is the usual answer, and it keeps the unsafe cast in one place.`
      ],
      analogy: `A restaurant menu board with three dishes written on it. The same board serves two purposes: the kitchen uses it as the list of things they can cook, and the waiters use it to decide whether an order is valid. If you ask for a dish that is not on the board, it is the board that tells you no.`,
      wrongCode: `const shades = ["red", "green", "blue"] as const;
type Shade = (typeof shades)[number];
const favourite: Shade = "purple";`,
      compilerError: `index.ts(3,7): error TS2322: Type '"purple"' is not assignable to type '"red" | "green" | "blue"'.`,
      code: `const shades = ["red", "green", "blue"] as const;
type Shade = (typeof shades)[number];

const channelIndex: Record<Shade, 0 | 1 | 2> = { red: 0, green: 1, blue: 2 };
const orange: readonly [number, number, number] = [255, 128, 0];

function channelValue(colour: readonly [number, number, number], shade: Shade): number {
  return colour[channelIndex[shade]];
}
function isShade(text: string): text is Shade {
  return (shades as readonly string[]).includes(text);
}
console.log(channelValue(orange, "green"), shades.length);
console.log(isShade("blue"), isShade("pink"));`,
      compilerResult: `No errors. Shade is "red" | "green" | "blue", and colour[channelIndex[shade]] is typed number.`,
      output: `128 3
true false`,
      note: `Without as const, shades is string[] and Shade collapses to string, so the wrongCode would compile and "purple" would slip through. The assertion is what makes the list useful as a type.`
    }
  ]
};

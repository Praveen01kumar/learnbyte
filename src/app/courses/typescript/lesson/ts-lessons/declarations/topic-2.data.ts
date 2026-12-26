import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Hoisting: calling before the definition`,
  level: `beginner`,
  paragraphs: [
    `Before a scope starts running, JavaScript sets up its function declarations, body and all. So you may call a function on line 1 that is written on line 40. This is hoisting, and of all the ways to write a function only the declaration has it in full.`,
    `It lets you order a file for the reader. The main story comes first, the helpers follow, like a newspaper article that starts with the news and keeps the background for later. The compiler knows the rule and accepts such calls without a word.`,
    `A function stored in a const or let behaves like any variable. The name exists from the start of the block and is unusable until the line has run. TypeScript catches the direct cases with TS2448.`
  ],
  analogy: `The cast list is printed before the play begins. You can look up who plays the ghost, although the ghost only walks on in the third act.`,
  wrongCode: `console.log(formatDuration(95));

const formatDuration = (minutes: number): string =>
  \`\${Math.floor(minutes / 60)}h \${minutes % 60}m\`;`,
  compilerError: `index.ts(1,13): error TS2448: Block-scoped variable 'formatDuration' used before its declaration.
index.ts(1,13): error TS2454: Variable 'formatDuration' is used before being assigned.`,
  code: `printSchedule([
  { talk: "Opening", minutes: 20 },
  { talk: "Slow databases", minutes: 95 },
]);

function printSchedule(entries: { talk: string; minutes: number }[]): void {
  for (const { talk, minutes } of entries) {
    console.log(\`\${talk}: \${formatDuration(minutes)}\`);
  }
}

function formatDuration(minutes: number): string {
  return \`\${Math.floor(minutes / 60)}h \${minutes % 60}m\`;
}`,
  compilerResult: `No errors.`,
  output: `Opening: 0h 20m
Slow databases: 1h 35m`,
  note: `Choose one order per file. Either helpers first or story first. A mix of both forces everybody to scroll.`,
  mistakes: [
    `Converting a declaration to an arrow function without checking who calls it. If a call sits above it, the program breaks at startup.`,
    `Relying on hoisting across files. An imported function is available because its module runs first, and that is a different mechanism, with its own trouble when imports go in circles.`
  ],
  edgeCases: [
    `Hoisting has no measurable cost. Order your functions for people.`
  ],
  subsections: [
    {
      heading: `2.1 Hoisted functions, variables that are not`,
      level: `intermediate`,
      paragraphs: [
        `The function travels to the top, but the constants it uses stay where they are. Call it too early and the function runs, reaches for a constant that has not been initialised, and throws a ReferenceError.`,
        `TypeScript does not follow the call into the body, so you get no warning. Keep constants above the first statement that does something, and the whole category disappears.`
      ],
      analogy: `The electrician arrives at eight as promised. The cable is delivered at ten. An early start is of no use without the material.`,
      wrongCode: `console.log(rentalPrice("canoe", 3));

const dayRates = { canoe: 35, kayak: 28 };

function rentalPrice(boat: "canoe" | "kayak", days: number): number {
  return dayRates[boat] * days;
}`,
      compilerError: `No compiler error. At runtime:
ReferenceError: Cannot access 'dayRates' before initialization`,
      code: `const dayRates = { canoe: 35, kayak: 28 };

console.log("canoe:", rentalPrice("canoe", 3));
console.log("kayak:", rentalPrice("kayak", 1));

function rentalPrice(boat: "canoe" | "kayak", days: number): number {
  return dayRates[boat] * days;
}`,
      compilerResult: `No errors.`,
      output: `canoe: 105
kayak: 28`,
      note: `A good file layout: imports, constants, exported functions, helpers, and code that runs immediately at the very end, or in a file of its own.`
    },
    {
      heading: `2.2 Declarations inside blocks`,
      level: `advanced`,
      paragraphs: [
        `You can declare a function inside an if. In modules, where strict mode always applies, it then belongs to that block and is hoisted only to the top of it. Outside the block the name is unknown.`,
        `Old sloppy scripts treated this differently from browser to browser, which is why TypeScript refuses the construct when the target is ES5 and the code is in strict mode. With a modern target it is fine. Even so, choosing between two implementations is clearer with a const and a conditional expression.`
      ],
      analogy: `A pop-up shop inside the station exists for travellers in the station. Asking for it from the street gets you a blank look.`,
      wrongCode: `const metric = true;

if (metric) {
  function distanceText(km: number): string {
    return \`\${km} km\`;
  }
}

console.log(distanceText(12));`,
      compilerError: `index.ts(9,13): error TS2304: Cannot find name 'distanceText'.`,
      code: `function describeKm(km: number): string {
  return \`\${km} km\`;
}

function describeMiles(km: number): string {
  return \`\${(km / 1.609344).toFixed(1)} mi\`;
}

for (const metric of [true, false]) {
  const distanceText = metric ? describeKm : describeMiles;
  console.log(distanceText(12));
}`,
      compilerResult: `No errors.`,
      output: `12 km
7.5 mi`,
      note: `Both functions have the same signature, so distanceText has one clear type. If they differed, the compiler would tell you here and not at some distant call.`
    }
  ]
};

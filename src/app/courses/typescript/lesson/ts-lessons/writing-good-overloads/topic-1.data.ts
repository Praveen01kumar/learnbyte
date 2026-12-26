import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What an overload promises`,
  level: `intermediate`,
  paragraphs: [
    `An overloaded function has two or more signatures without a body, directly followed by one implementation with a body. Callers see the list. The implementation is for you.`,
    `At a call, the compiler goes through the list from the top and takes the first signature whose parameters accept the arguments. Its return type becomes the type of the call. The rest of the list is ignored from there on, and so is the body. This decision is made while compiling. At runtime there is one ordinary JavaScript function, and it has to find out by itself, with typeof or a length check, which kind of call it received.`,
    `That makes the purpose narrow and clear. Overloads express a link between the form of the arguments and the type of the result. When the result has the same type for every form of call, there is no link to express and one signature will do.`
  ],
  analogy: `The ticket desk at a railway station has a price board: adult, one ticket; family, a booklet of four. You find your line, and you know what you will be holding before you pay. Behind the glass, there is one clerk doing all of it.`,
  wrongCode: `function platformsFor(train: string | string[]): number | number[] {
  const lookup = (code: string): number => code.length + 2;
  return Array.isArray(train) ? train.map(lookup) : lookup(train);
}

const next: number = platformsFor("IC204");`,
  compilerError: `index.ts(6,7): error TS2322: Type 'number | number[]' is not assignable to type 'number'.
  Type 'number[]' is not assignable to type 'number'.`,
  code: `function platformsFor(train: string): number;
function platformsFor(trains: string[]): number[];
function platformsFor(train: string | string[]): number | number[] {
  const lookup = (code: string): number => code.length + 2;
  return Array.isArray(train) ? train.map(lookup) : lookup(train);
}

const next: number = platformsFor("IC204");
const board: number[] = platformsFor(["RE7", "S1"]);
console.log(next, board.join("/"));`,
  compilerResult: `No errors. The first call resolves to number and the second to number[], although the body is the same as in the wrong version.`,
  emittedJs: `function platformsFor(train) {
    const lookup = (code) => code.length + 2;
    return Array.isArray(train) ? train.map(lookup) : lookup(train);
}
const next = platformsFor("IC204");
const board = platformsFor(["RE7", "S1"]);
console.log(next, board.join("/"));`,
  output: `7 5/4`,
  note: `Look at the emitted JavaScript: one function, no trace of the signatures. Whatever tells the calls apart must be written in the body.`,
  mistakes: [
    `Expecting one body per signature, as in Java or C#. TypeScript has one implementation, and it handles every form.`,
    `Writing overloads whose return types are all equal. A union parameter says the same thing in one line.`
  ],
  edgeCases: [
    `Overloads need the function keyword, a class method or a type with several call signatures. An arrow function has no place to write the list, but it can be assigned to a variable with such a type if its own type fits every signature.`
  ],
  subsections: [
    {
      heading: `1.1 The implementation is not on the list`,
      level: `intermediate`,
      paragraphs: [
        `The signature above the body looks like one more option. It is not. Callers cannot use it, and the editor does not show it. If the body accepts string | string[] and no overload does, then a caller holding exactly that union gets TS2769.`,
        `The message then walks through every overload and explains why each one failed. Reading it from the last entry upwards is often quicker, but the real question is a different one: is the caller wrong, or is a signature missing from the list?`
      ],
      analogy: `The kitchen can cook without salt, without nuts and half portions. If the menu does not mention it, guests cannot order it by pointing at the menu.`,
      wrongCode: `function mute(channel: string): string;
function mute(channels: string[]): string;
function mute(target: string | string[]): string {
  return \`muted \${Array.isArray(target) ? target.join(" and ") : target}\`;
}

function muteAny(selection: string | string[]): string {
  return mute(selection);
}`,
      compilerError: `index.ts(8,15): error TS2769: No overload matches this call.
  Overload 1 of 2, '(channel: string): string', gave the following error.
    Argument of type 'string | string[]' is not assignable to parameter of type 'string'.
      Type 'string[]' is not assignable to type 'string'.
  Overload 2 of 2, '(channels: string[]): string', gave the following error.
    Argument of type 'string | string[]' is not assignable to parameter of type 'string[]'.
      Type 'string' is not assignable to type 'string[]'.`,
      code: `function mute(target: string | string[]): string {
  return \`muted \${Array.isArray(target) ? target.join(" and ") : target}\`;
}

function muteAny(selection: string | string[]): string {
  return mute(selection);
}

console.log(muteAny("drums"));
console.log(muteAny(["drums", "bass"]));`,
      compilerResult: `No errors.`,
      output: `muted drums
muted drums and bass`,
      note: `The fix here is to delete the overloads. Both returned string, so they gave callers nothing and took the union away.`
    },
    {
      heading: `1.2 How far the implementation is checked`,
      level: `intermediate`,
      paragraphs: [
        `The compiler does compare each overload with the implementation signature, using a loose test. Parameters have to be compatible in one direction or the other, and so do the return types. If the implementation cannot take a form at all, you get TS2394 on the overload.`,
        `Make the implementation signature the union of everything above it. Parameters which only some forms have become optional.`
      ],
      analogy: `If the poster promises rides for adults and children, the seats must fit both. The inspector checks the seat width, not whether the ride is any fun.`,
      wrongCode: `function reserve(table: number): string;
function reserve(guest: string, table: number): string;
function reserve(guest: string, table: number): string {
  return \`\${guest} at table \${table}\`;
}`,
      compilerError: `index.ts(1,10): error TS2394: This overload signature is not compatible with its implementation signature.`,
      code: `function reserve(table: number): string;
function reserve(guest: string, table: number): string;
function reserve(first: string | number, second?: number): string {
  if (typeof first === "number") {
    return \`table \${first} is held for walk-ins\`;
  }
  return \`table \${second} is held for \${first}\`;
}

console.log(reserve(4));
console.log(reserve("Okafor", 7));`,
      compilerResult: `No errors.`,
      output: `table 4 is held for walk-ins
table 7 is held for Okafor`,
      note: `In the last line the type of second is number | undefined. The body does not know that a string first argument always comes with a table number, because the overloads tell it nothing.`
    }
  ]
};

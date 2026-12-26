import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Limits: flags, safety and design`,
  level: `advanced`,
  paragraphs: [
    `Reverse mapping knows single values only. For a combination of flags there is no entry, unless the combination itself is a member. Access[5] is undefined even though 5 is Read plus Execute. Split the number into bits first, and look up each bit.`,
    `Another limit is the type. The result is string, so nothing prevents you from comparing it with a misspelled name. If code makes decisions based on names of members, something has gone wrong: compare with the member and let the compiler help.`,
    `Finally, the mapping ties your output to identifiers. Rename a member in a refactoring, and log searches, dashboards or exported files that contained the old name stop matching. If somebody outside of the code depends on the text, give it a table of its own.`
  ],
  analogy: `A barcode scanner knows every product. If you put three products on the scanner at once, it does not know "the usual breakfast". You have to pull the products through one by one.`,
  wrongCode: `enum Access {
  Read = 1,
  Write = 2,
  Execute = 4,
}

const script: Access = Access.Read | Access.Execute;
console.log(Access[script]);`,
  compilerError: `No compiler error. At runtime:
undefined`,
  code: `enum Access {
  Read = 1,
  Write = 2,
  Execute = 4,
}

function accessNames(access: Access): string[] {
  return Object.values(Access)
    .filter((bit): bit is Access => typeof bit === "number" && (access & bit) === bit)
    .map((bit) => Access[bit]);
}

console.log(accessNames(Access.Read | Access.Execute));
console.log(accessNames(Access.Write));`,
  compilerResult: `No errors.`,
  output: `[ 'Read', 'Execute' ]
[ 'Write' ]`,
  note: `If the enum has a member None with the value 0, exclude it from the filter, because access & 0 is always 0.`,
  mistakes: [
    `Writing if (Access[value] === "Raed"). The comparison is just false, without any hint at the typo.`,
    `Exporting files whose column values are member names, and then renaming a member.`
  ],
  edgeCases: [
    `In a numeric enum with 10,000 generated entries, the reverse half is real memory. A const enum or plain constants avoid it.`
  ],
  subsections: [
    {
      heading: `6.1 Names with a precise type`,
      level: `advanced`,
      paragraphs: [
        `You can improve on the plain string when the member is known. The type below maps from a member to its name, and the function returns the name belonging to the type of the argument. For a known member the result is one literal, for a variable it is the union of all names.`,
        `A typo in a comparison is now an error, because the union does not contain the misspelled word. It is a nice piece of type work. Consider first whether a comparison with the member would not be simpler.`
      ],
      analogy: `A name tag machine prints from the staff list. It cannot print a name that is not on the list, and so a misprint is visible right at the machine and not at the reception.`,
      wrongCode: `enum Lamp {
  Off = 0,
  On = 1,
}

type LampName = keyof typeof Lamp;

function lampName(lamp: Lamp): LampName {
  return Lamp[lamp] as LampName;
}

if (lampName(Lamp.On) === "Onn") console.log("bright");`,
      compilerError: `index.ts(12,5): error TS2367: This comparison appears to be unintentional because the types '"Off" | "On"' and '"Onn"' have no overlap.`,
      code: `enum Lamp {
  Off = 0,
  On = 1,
}

type LampName = keyof typeof Lamp;

function lampName(lamp: Lamp): LampName {
  return Lamp[lamp] as LampName;
}

const name = lampName(Lamp.On);
console.log(name === "On" ? "bright" : "dark");`,
      compilerResult: `No errors.`,
      output: `bright`,
      note: `The assertion is as good as the argument. A number from outside should be checked before it gets here.`
    },
    {
      heading: `6.2 Is this number a member at all?`,
      level: `advanced`,
      paragraphs: [
        `The reverse entry doubles as a membership test: if the object has a string stored under a number, that number is a value of the enum. Together with a type predicate you get a guard without writing a list.`,
        `The guard takes a number, so nobody can pass "On" by mistake. With a parameter of type string you would have to be more careful, because the names are keys of the object as well.`
      ],
      analogy: `To check whether room 31 exists you can try the key cabinet. If there is a key with a name tag on hook 31, the room exists. An empty hook tells you just as much.`,
      wrongCode: `enum Aisle {
  Dairy = 3,
  Bakery = 7,
}

function isAisle(value: string): value is Aisle {
  return value in Aisle;
}`,
      compilerError: `index.ts(6,43): error TS2677: A type predicate's type must be assignable to its parameter's type.
  Type 'Aisle' is not assignable to type 'string'.`,
      code: `enum Aisle {
  Dairy = 3,
  Bakery = 7,
}

function isAisle(value: number): value is Aisle {
  return typeof Aisle[value] === "string";
}

for (const scanned of [3, 4, 7]) {
  console.log(scanned, isAisle(scanned) ? Aisle[scanned] : "no aisle");
}`,
      compilerResult: `No errors.`,
      output: `3 Dairy
4 no aisle
7 Bakery`,
      note: `The same test is unsuitable for flags, where valid combinations have no entry.`
    }
  ]
};

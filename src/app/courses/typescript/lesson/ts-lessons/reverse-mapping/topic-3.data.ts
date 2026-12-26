import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. When the lookup returns undefined`,
  level: `intermediate`,
  paragraphs: [
    `The type of Gear[n] is string for every number n. At run time that is true only if n is one of the values. For any other number the object has no such property and you get undefined, in a variable that TypeScript believes to be a string.`,
    `Most of the time nothing dramatic happens. The word "undefined" appears in a message and somebody is puzzled. It becomes a crash as soon as a string method is called on the result.`,
    `The typing is a deliberate simplification, the same one that applies to arrays. You can ask for the strict version with the compiler option noUncheckedIndexedAccess, or you check the value yourself.`
  ],
  analogy: `A telephone operator who always answers "connecting you" sounds reassuring. If nobody has that number, you end up listening to silence.`,
  wrongCode: `enum Phase {
  Seed = 1,
  Sprout,
  Bloom,
}

const fromSensor: number = 7;
console.log(\`phase: \${Phase[fromSensor]}\`);
console.log(Phase[fromSensor].toLowerCase());`,
  compilerError: `No compiler error. At runtime:
phase: undefined
TypeError: Cannot read properties of undefined (reading 'toLowerCase')`,
  code: `enum Phase {
  Seed = 1,
  Sprout,
  Bloom,
}

function phaseName(value: number): string {
  const name: string | undefined = Phase[value];
  return name ?? \`unknown phase \${value}\`;
}

console.log(phaseName(3));
console.log(phaseName(7));`,
  compilerResult: `No errors.`,
  output: `Bloom
unknown phase 7`,
  note: `The annotation string | undefined costs nothing and makes the check meaningful to readers and to lint rules that dislike unnecessary conditions.`,
  mistakes: [
    `Calling a method directly on a reverse lookup whose number came from outside.`,
    `Printing the lookup only, without the number. In the failure case the message then contains no information at all.`
  ],
  edgeCases: [
    `A lookup with a variable of the enum type is safe only as far as the variable is honest. A plain number can be assigned to a numeric enum without a complaint.`
  ],
  subsections: [
    {
      heading: `3.1 Letting the compiler add undefined`,
      level: `intermediate`,
      paragraphs: [
        `With noUncheckedIndexedAccess turned on, reading by an arbitrary number yields string | undefined, and you are forced to handle the gap. The option is not part of strict, so you have to enable it separately.`,
        `It makes a nice distinction here. If the key has the enum type, the result stays string, as the compiler trusts it to be a member. If the key is a plain number, undefined is added. Exactly the cases that deserve attention are flagged.`
      ],
      analogy: `A strict librarian hands you any book from the catalogue without a word. If you come with a number you scribbled down yourself, she says: let us see whether that exists.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true
  }
}`,
      wrongCode: `enum Berry {
  Currant,
  Elder,
}

const picked: number = 5;
const label: string = Berry[picked];`,
      compilerError: `index.ts(7,7): error TS2322: Type 'string | undefined' is not assignable to type 'string'.
  Type 'undefined' is not assignable to type 'string'.`,
      code: `enum Berry {
  Currant,
  Elder,
}

const picked: number = 5;
const label: string = Berry[picked] ?? "no such berry";
const favourite: Berry = Berry.Elder;
const favouriteLabel: string = Berry[favourite];

console.log(label);
console.log(favouriteLabel);`,
      compilerResult: `No errors.`,
      output: `no such berry
Elder`,
      note: `In an existing project the option produces many errors in array code. For a new project, turn it on from the start.`
    },
    {
      heading: `3.2 Two members, one number, one name`,
      level: `intermediate`,
      paragraphs: [
        `If two members have the same value, they compete for the same reverse entry. The object is filled from top to bottom, so the later one wins. The earlier member still works in the forward direction, but its name never comes back.`,
        `Aliases are the typical source: you rename a member and keep the former name for a while. Put the preferred name last, and the logs show what you want.`
      ],
      analogy: `Two people share a letterbox. The postman reads the name on the front, and that is the label that was stuck on last.`,
      wrongCode: `enum LinePart {
  Conveyor = 1,
  Transport = 2,
  Feeder = 3,
  FeederOld = 3,
}

console.log(LinePart[LinePart.Feeder]);`,
      compilerError: `No compiler error. At runtime:
FeederOld`,
      code: `enum BeltPart {
  Conveyor = 1,
  Transport = 2,
  FeederOld = 3,
  Feeder = 3,
}

console.log(BeltPart[BeltPart.FeederOld]);
console.log(BeltPart.Feeder === BeltPart.FeederOld);
console.log(Object.keys(BeltPart).length);`,
      compilerResult: `No errors.`,
      output: `Feeder
true
7`,
      note: `Four members, but only seven keys instead of eight. A key count that is too low is a simple test for duplicates.`
    }
  ]
};

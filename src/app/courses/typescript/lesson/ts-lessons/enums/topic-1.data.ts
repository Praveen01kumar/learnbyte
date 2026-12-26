import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A fixed set of choices with names`,
  level: `beginner`,
  paragraphs: [
    `An enum declaration starts with the keyword enum, then a name, then a list of members between braces. By convention both the enum and its members are written in PascalCase, and the enum name is singular, because a variable of that type holds one of the choices and not all of them.`,
    `The type checker treats the enum name as a type. A parameter of type SeatZone accepts the members of SeatZone. It rejects a random string, and it rejects a member of another enum even if the number behind it happens to be the same. That second rule is unusual in TypeScript, where matching shapes are normally enough. Enums are compared by identity: two separate enums are two separate types.`,
    `Use an enum when the set of options is known while you write the code and changes only when the code changes. Zones in a theatre qualify. The list of plays does not, that belongs in data.`
  ],
  analogy: `The dial on a washing machine has eight positions with printed labels. You cannot set it to "somewhat warm", and you do not need to know which electrical signal position five sends.`,
  wrongCode: `enum SeatZone {
  Stalls,
  Balcony,
  Box,
}

function priceFor(zone: SeatZone): number {
  return zone === SeatZone.Box ? 90 : 45;
}

console.log(priceFor("Box"));`,
  compilerError: `index.ts(11,22): error TS2345: Argument of type '"Box"' is not assignable to parameter of type 'SeatZone'.`,
  code: `enum SeatZone {
  Stalls,
  Balcony,
  Box,
}

function priceFor(zone: SeatZone): number {
  if (zone === SeatZone.Box) return 90;
  if (zone === SeatZone.Balcony) return 60;
  return 45;
}

console.log(priceFor(SeatZone.Box));
console.log(priceFor(SeatZone.Stalls));`,
  compilerResult: `No errors.`,
  output: `90
45`,
  note: `Notice that the error message says SeatZone, not number. The compiler talks in terms of the name you chose, which is half the benefit.`,
  mistakes: [
    `Writing the member name as a string, as in priceFor("Box"). The member is SeatZone.Box, the text "Box" is just text.`,
    `Naming the enum in the plural. A parameter written zone: SeatZones reads as if it holds several.`
  ],
  edgeCases: [
    `Two enums with identical members are not interchangeable. If two libraries each declare their own Direction, you need an explicit mapping between them.`
  ],
  subsections: [
    {
      heading: `1.1 Reading the members like properties`,
      level: `beginner`,
      paragraphs: [
        `You reach a member with a dot, exactly as on an object, or with square brackets and the name in quotes. Misspell it and you get the same kind of error as with any missing property, often with a suggestion attached.`,
        `Members are read-only. The compiler refuses an assignment such as LampMode.Dim = 5, because half of the program may already have been compiled on the assumption that the value is fixed.`
      ],
      analogy: `Street names are printed on signs. You look them up and follow them, you do not repaint a sign because you would prefer another name today.`,
      wrongCode: `enum LampMode {
  Off,
  Dim,
  Bright,
}

LampMode.Dim = 5;
console.log(LampMode.Brigth);`,
      compilerError: `index.ts(7,10): error TS2540: Cannot assign to 'Dim' because it is a read-only property.
index.ts(8,22): error TS2551: Property 'Brigth' does not exist on type 'typeof LampMode'. Did you mean 'Bright'?`,
      code: `enum LampMode {
  Off,
  Dim,
  Bright,
}

const evening = LampMode.Dim;
const byName = LampMode["Bright"];
console.log(evening, byName);
console.log(evening === LampMode.Dim);`,
      compilerResult: `No errors.`,
      output: `1 2
true`,
      note: `What you see in the console is 1 and 2, not the names. If logs should be readable, string values are the better choice, and that comes up in the next topic.`
    },
    {
      heading: `1.2 One declaration, a type and a value`,
      level: `beginner`,
      paragraphs: [
        `An interface lives only in the type world. A const lives only in the value world. An enum, like a class, creates both with a single declaration: the type LockState for annotations, and an object named LockState that exists when the program runs.`,
        `That is why you can write state: LockState on one line and pass LockState itself to a function on the next. The two uses look alike and mean different things. In a type position the name stands for one of the members, in an expression it stands for the whole object.`
      ],
      analogy: `"The menu" can mean the card on the table or the range of dishes the kitchen offers. Context tells you which one people mean, and a restaurant has both.`,
      wrongCode: `enum LockState {
  Open,
  Locked,
}

const door: LockState = LockState;`,
      compilerError: `index.ts(6,7): error TS2322: Type 'typeof LockState' is not assignable to type 'LockState'.`,
      code: `enum LockState {
  Open,
  Locked,
}

const door: LockState = LockState.Locked;
const wholeObject: typeof LockState = LockState;

console.log(door);
console.log(typeof wholeObject, wholeObject.Open);`,
      compilerResult: `No errors.`,
      output: `1
object 0`,
      note: `To describe the enum object itself, write typeof LockState. You will need it when a helper takes any enum as an argument.`
    }
  ]
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Which enums offer it`,
  level: `beginner`,
  paragraphs: [
    `Only members with a numeric value get the second entry. For a string member the compiler writes just name to value. A reverse entry there could overwrite a member, for example if one member is called Left with the value "Right" and another one is called Right.`,
    `A const enum has no object, so there is nothing to look into, neither forwards with a variable nor backwards. The compiler says so with TS2476 as soon as the key is not a string literal.`,
    `In an enum with both kinds of values, the numeric members have reverse entries and the string members do not. That is one more reason to avoid such mixtures.`
  ],
  analogy: `A dictionary from Dutch to Spanish does not automatically contain the way back. Some publishers print both parts in one volume, others sell only the first.`,
  wrongCode: `enum Direction {
  Left = "left",
  Right = "right",
}

const incoming = Direction.Left;
console.log(Direction[incoming]);`,
  compilerError: `index.ts(7,23): error TS2551: Property 'left' does not exist on type 'typeof Direction'. Did you mean 'Left'?`,
  code: `enum TurnSignal {
  Off,
  Left,
  Right,
}

enum Horn {
  Short = "short",
  Long = "long",
}

console.log(TurnSignal[1]);
console.log(Object.keys(TurnSignal).length, Object.keys(Horn).length);`,
  compilerResult: `No errors. Three numeric members produce six keys, two string members produce two.`,
  output: `Left
6 2`,
  note: `The suggestion to use Left is misleading, because you wanted the name and not the value. When no member name resembles the text, you get TS7053 about an implicit any instead. Both mean that this object has no such key.`,
  mistakes: [
    `Switching off noImplicitAny or adding as any to get a reverse lookup on a string enum. It compiles and prints undefined.`,
    `Changing an enum from const to regular just for a debug message, without considering the added object.`
  ],
  edgeCases: [
    `Computed members have reverse entries too, provided the value is a number. The entry is created while the program loads.`
  ],
  subsections: [
    {
      heading: `2.1 const enum and the missing object`,
      level: `intermediate`,
      paragraphs: [
        `With a const enum you may write Signal.Stop or Signal["Stop"], as both can be replaced by the value at compile time. A lookup by number cannot be replaced in general, since the number may only be known later.`,
        `Turning on preserveConstEnums keeps the object in the output, but that does not help you here. The type checker still refuses the lookup in your source.`
      ],
      analogy: `A magician who has the whole deck in his head can name every card you ask for. But you cannot leaf through a deck that is not on the table.`,
      wrongCode: `const enum Signal {
  Stop,
  Go,
}

const next: number = 1;
console.log(Signal[next]);`,
      compilerError: `index.ts(7,20): error TS2476: A const enum member can only be accessed using a string literal.`,
      code: `const enum Signal {
  Stop,
  Go,
}

const signalNames: Record<Signal, string> = {
  [Signal.Stop]: "stop",
  [Signal.Go]: "go",
};

console.log(signalNames[Signal.Go]);`,
      compilerResult: `No errors.`,
      emittedJs: `const signalNames = {
    [0 /* Signal.Stop */]: "stop",
    [1 /* Signal.Go */]: "go",
};
console.log(signalNames[1 /* Signal.Go */]);`,
      output: `go`,
      note: `A Record written by hand is the usual replacement. It is checked for completeness, and the text may differ from the member name.`
    },
    {
      heading: `2.2 A mixed enum answers only sometimes`,
      level: `intermediate`,
      paragraphs: [
        `In an enum with numbers and strings, the brackets accept a number, and the string members are left out of the mapping. If you hold a variable of the enum type, it could be either, and the compiler refuses to look it up.`,
        `You can narrow with typeof first. The branch for numbers has the reverse entry, the branch for strings uses the text itself, which in many cases is readable enough.`
      ],
      analogy: `Some doors in the building have a number, others only a name plate. The plan at the entrance lists numbers and the names that belong to them. For the others you simply read the plate.`,
      wrongCode: `enum Outcome {
  Ok = 0,
  Partial = 1,
  Aborted = "aborted",
}

function nameOf(outcome: Outcome): string {
  return Outcome[outcome];
}`,
      compilerError: `index.ts(8,18): error TS7015: Element implicitly has an 'any' type because index expression is not of type 'number'.`,
      code: `enum Outcome {
  Ok = 0,
  Partial = 1,
  Aborted = "aborted",
}

function nameOf(outcome: Outcome): string {
  return typeof outcome === "number" ? Outcome[outcome] : outcome;
}

console.log(nameOf(Outcome.Partial));
console.log(nameOf(Outcome.Aborted));`,
      compilerResult: `No errors.`,
      output: `Partial
aborted`,
      note: `Note the inconsistent result: "Partial" with a capital letter and "aborted" without. This is what mixed enums do to the code around them.`
    }
  ]
};

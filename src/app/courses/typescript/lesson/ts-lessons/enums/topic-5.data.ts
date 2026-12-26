import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Values that arrive from outside`,
  level: `intermediate`,
  paragraphs: [
    `Inside your program the compiler guarantees that a variable of enum type holds a member. At the edge it can promise nothing. A query parameter is a string, a column from the database is a number, and JSON.parse returns any.`,
    `The tempting shortcut is value as Channel. It compiles and checks nothing. The wrong value travels inward until some switch falls through all its cases, far away from the place where it entered.`,
    `The enum object helps here. It holds the list of valid values at runtime, so a small function can compare against it and hand back a properly typed result.`
  ],
  analogy: `A nightclub wristband means the check at the door has been done. Putting a wristband on people without looking at their ticket gives you a room full of wristbands and no idea who paid.`,
  wrongCode: `enum Channel {
  Email = "email",
  Sms = "sms",
}

function send(channel: Channel): string {
  switch (channel) {
    case Channel.Email:
      return "mail queued";
    case Channel.Sms:
      return "text queued";
  }
}

const fromQuery = "fax" as Channel;
console.log(send(fromQuery).toUpperCase());`,
  compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'toUpperCase')`,
  code: `enum Channel {
  Email = "email",
  Sms = "sms",
}

function isChannel(value: string): value is Channel {
  return Object.values<string>(Channel).includes(value);
}

function parseChannel(value: string): Channel {
  if (!isChannel(value)) {
    throw new Error(\`Unknown channel "\${value}"\`);
  }
  return value;
}

console.log(parseChannel("sms"));
try {
  parseChannel("fax");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
  compilerResult: `No errors.`,
  output: `sms
Unknown channel "fax"`,
  note: `The type argument in Object.values<string> widens the list to string[]. Without it, includes accepts only a Channel, which is what you are trying to find out.`,
  mistakes: [
    `Using as to convert input. An assertion is a promise from you to the compiler, and you have not checked anything yet.`,
    `Validating in five places. Parse once where the value enters and pass the enum type from there.`
  ],
  edgeCases: [
    `Object.values builds a new array on each call. In a hot path, create a Set of the values once and reuse it.`
  ],
  subsections: [
    {
      heading: `5.1 Checking numbers`,
      level: `intermediate`,
      paragraphs: [
        `Numeric enums need a slightly different guard, because the object also contains the names. Filter for numbers first, or check that the value is a number and that the enum has an entry under it.`,
        `Since TypeScript 5.0 the compiler catches literal numbers outside the enum. A variable of type number is still accepted, though, and that is precisely what you get from a database driver.`
      ],
      analogy: `A bouncer who knows that wristbands run from 1 to 200 will stop number 900. Told only "it has a number on it", he lets anyone in.`,
      wrongCode: `enum Gate {
  A = 1,
  B = 2,
}

const assigned: Gate = 9;`,
      compilerError: `index.ts(6,7): error TS2322: Type '9' is not assignable to type 'Gate'.`,
      code: `enum Gate {
  A = 1,
  B = 2,
}

function toGate(value: number): Gate | undefined {
  const known = Object.values(Gate).filter((entry) => typeof entry === "number");
  return known.includes(value) ? value : undefined;
}

console.log(toGate(2));
console.log(toGate(9));`,
      compilerResult: `No errors.`,
      output: `2
undefined`,
      note: `The function may return value directly since number is assignable to a numeric enum. The compiler is not verifying your check here, so test it.`
    },
    {
      heading: `5.2 From a member name to a member`,
      level: `advanced`,
      paragraphs: [
        `Configuration files often contain the name, "Verbose", and not the value behind it. The set of names has its own type: keyof typeof LogLevel. Read it in two steps. typeof LogLevel is the type of the enum object, and keyof lists its named keys.`,
        `The numeric reverse keys are not part of that type, only the names you declared. A guard therefore has to exclude numeric-looking text, or "0" would slip through. Object.hasOwn is safer here than the in operator, which also says yes to inherited names such as "toString".`
      ],
      analogy: `At the station you ask for "the train to Ghent", not for "train 1823". The desk looks up the number for you, and tells you if there is no such destination.`,
      wrongCode: `enum LogLevel {
  Silent,
  Verbose,
}

type LogLevelName = keyof typeof LogLevel;
const configured: LogLevelName = "verbose";`,
      compilerError: `index.ts(7,7): error TS2820: Type '"verbose"' is not assignable to type '"Silent" | "Verbose"'. Did you mean '"Verbose"'?`,
      code: `enum LogLevel {
  Silent,
  Verbose,
}

type LogLevelName = keyof typeof LogLevel;

function isLevelName(text: string): text is LogLevelName {
  return Object.hasOwn(LogLevel, text) && Number.isNaN(Number(text));
}

for (const text of ["Verbose", "verbose", "0"]) {
  console.log(text, "->", isLevelName(text) ? LogLevel[text] : "rejected");
}`,
      compilerResult: `No errors.`,
      output: `Verbose -> 1
verbose -> rejected
0 -> rejected`,
      note: `Names are case sensitive. If users type them by hand, normalise the text before you look it up.`
    }
  ]
};

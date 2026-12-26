import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Expected and unexpected failures`,
  level: `beginner`,
  paragraphs: [
    `Sort every failure into one of two groups before you write any code for it. An expected failure is part of the job: the size is sold out, the date is in the past, the voucher has been used. The caller can do something sensible about it, so it belongs in the return type. An unexpected failure means that the program or its surroundings are not in the state you assumed: a negative index, a missing configuration, a full disk. The function on the spot can do nothing about it. Throw.`,
    `The test question is: would a good colleague, reading the calling code, want to be reminded of this case? If yes, put it in the type, and the compiler will do the reminding. If the only answer to it is "then we have a bug", an exception is right. It stops the work, unwinds the stack and leaves a trace.`,
    `The same event may be in different groups for different functions. A missing file is expected when you look for an optional settings file, and unexpected when the file was written by your own program a second ago.`
  ],
  analogy: `At a skate hire counter "size 41 is out" is a normal sentence, and the clerk offers you 42. "The floor has a hole in it" is not something to discuss at the counter. You close the hall.`,
  diagram: `failure                       who can act on it     how to express it
sold out, invalid input  ->   the direct caller ->  part of the return type
bug, broken environment  ->   nobody nearby     ->  throw, handle at the top`,
  wrongCode: `type Hire = { kind: "pair"; locker: number } | { kind: "soldOut"; nearest: number };

function hireSkates(size: number): Hire {
  return size === 41 ? { kind: "soldOut", nearest: 42 } : { kind: "pair", locker: size + 100 };
}

console.log(hireSkates(41).locker);`,
  compilerError: `index.ts(7,28): error TS2339: Property 'locker' does not exist on type 'Hire'.
  Property 'locker' does not exist on type '{ kind: "soldOut"; nearest: number; }'.`,
  code: `type Hire = { kind: "pair"; locker: number } | { kind: "soldOut"; nearest: number };

const racks = new Map([[40, 2], [41, 0], [42, 5]]);

function hireSkates(size: number): Hire {
  const pairs = racks.get(size);
  if (pairs === undefined) {
    throw new RangeError(\`size \${size} does not exist, the form should not offer it\`);
  }
  if (pairs === 0) return { kind: "soldOut", nearest: size + 1 };
  racks.set(size, pairs - 1);
  return { kind: "pair", locker: 100 + size };
}

for (const size of [40, 41]) {
  const hire = hireSkates(size);
  console.log(hire.kind === "pair" ? \`locker \${hire.locker}\` : \`try size \${hire.nearest}\`);
}`,
  compilerResult: `No errors.`,
  output: `locker 140
try size 42`,
  note: `Sold out carries nearest, a fact the caller can use right away. An exception with a text would have left the caller to take the sentence apart.`,
  mistakes: [
    `Throwing for results that occur daily. Callers then use try and catch as a kind of if, and real bugs disappear in the same block.`,
    `Returning null for every sort of failure. The caller learns that something went wrong and has no idea what.`
  ],
  edgeCases: [
    `Creating an Error records a stack trace, which costs far more than returning an object. In a loop over thousands of invalid rows that becomes noticeable.`
  ],
  subsections: [
    {
      heading: `1.1 What the signature leaves out`,
      level: `beginner`,
      paragraphs: [
        `Java has checked exceptions, TypeScript has nothing of the kind. A function that throws looks exactly like one that does not, and the compiler never tells a caller about it. You can write @throws in a comment, and good libraries do, but no tool in the standard compiler checks it.`,
        `That is the real argument for return types. An added failure in a union makes all callers look at it. An added throw is noticed when it happens.`
      ],
      analogy: `One museum prints "closed on Mondays" on the ticket. The other hangs a note on the door, to be read by those who have already travelled there.`,
      wrongCode: `function readThermometer(text: string): number {
  const celsius = Number.parseFloat(text);
  if (Number.isNaN(celsius)) throw new Error(\`not a temperature: \${text}\`);
  return celsius;
}

const readings = ["18.5", "n/a", "21"].map(readThermometer);
console.log(readings);`,
      compilerError: `No compiler error. At runtime:
Error: not a temperature: n/a`,
      code: `type Reading = number | "unreadable";

function readThermometer(text: string): Reading {
  const celsius = Number.parseFloat(text);
  return Number.isNaN(celsius) ? "unreadable" : celsius;
}

const readings = ["18.5", "n/a", "21"].map(readThermometer);
const usable = readings.filter((reading): reading is number => reading !== "unreadable");
console.log(usable, \`\${readings.length - usable.length} unreadable\`);`,
      compilerResult: `No errors.`,
      output: `[ 18.5, 21 ] 1 unreadable`,
      note: `For one simple kind of failure a literal in the union is enough. You do not need a wrapper object for everything.`
    },
    {
      heading: `1.2 Stopping early when an assumption is broken`,
      level: `intermediate`,
      paragraphs: [
        `For the unexpected group a tiny helper is enough. It takes a condition and a message and throws if the condition does not hold. With asserts condition as its return type, available since TypeScript 3.7, the compiler also learns from it: after the call the condition counts as true and types are narrowed.`,
        `One formal requirement trips people up. The function must have an explicit type at the place where it is called. A function declaration has that automatically. An arrow function in a const does not, unless you annotate the constant.`
      ],
      analogy: `The pilot goes through the checklist on the ground. A lamp that does not light up there costs ten minutes. Nobody wants to find it in the air.`,
      wrongCode: `const invariant = (condition: unknown, message: string): asserts condition => {
  if (!condition) throw new Error(message);
};

const floors = new Map([["egypt", 2]]);
const floor = floors.get("egypt");
invariant(floor, "egypt has no floor");`,
      compilerError: `index.ts(7,1): error TS2775: Assertions require every name in the call target to be declared with an explicit type annotation.`,
      code: `function invariant(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(\`Broken assumption: \${message}\`);
}

const floors = new Map([["egypt", 2], ["coins", 1]]);

function audioTrack(room: string): string {
  const floor = floors.get(room);
  invariant(floor !== undefined, \`room "\${room}" is missing from the floor plan\`);
  return \`track \${floor.toFixed(0)}0\`;
}

console.log(audioTrack("egypt"));
try {
  audioTrack("egpyt");
} catch (error) {
  console.log(error instanceof Error ? error.message : "unknown");
}`,
      compilerResult: `No errors.`,
      output: `track 20
Broken assumption: room "egpyt" is missing from the floor plan`,
      note: `Write the condition so that valid falsy values pass. invariant(floor, ...) would throw for floor 0, and the ground floor does exist.`
    }
  ]
};

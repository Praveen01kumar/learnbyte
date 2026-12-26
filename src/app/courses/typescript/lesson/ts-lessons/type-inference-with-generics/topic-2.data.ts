import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. From several candidates to one type`,
  level: `intermediate`,
  paragraphs: [
    `A type parameter used in two places collects two candidates. The compiler does not form a union of them as a rule. It looks for one candidate that all others are assignable to, and takes that. If a base type and a derived type are present, the base type wins, whatever the order.`,
    `If no such candidate exists, the first one is taken, and the check afterwards reports the other argument as wrong. The decision may look arbitrary but is deliberate. If every contradiction became a union, a function comparing two values of the same type would accept any two values, and T would have lost its purpose.`,
    `Object literals are an exception. Two literals with different properties are combined into a union in which the missing properties appear as optional and undefined.`
  ],
  analogy: `Two friends want to choose one film. If one says "a western" and the other "any film", the shelf that covers both wishes is the one with all films. If one says western and the other opera, they have to talk.`,
  wrongCode: `function closest<Value>(first: Value, second: Value, target: Value): Value {
  return target === second ? second : first;
}

const label: string = "18:30";
const hour: number = 18;
closest(label, hour, label);`,
  compilerError: `index.ts(7,16): error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.`,
  code: `class Alarm {
  constructor(readonly time: string) {}
}
class SnoozeAlarm extends Alarm {
  constructor(time: string, readonly minutes: number) {
    super(time);
  }
}

function earlier<Entry>(first: Entry, second: Entry, isEarlier: (a: Entry, b: Entry) => boolean): Entry {
  return isEarlier(second, first) ? second : first;
}

const next = earlier(new SnoozeAlarm("07:10", 9), new Alarm("06:55"), (a, b) => a.time < b.time);
console.log(next.time, next instanceof SnoozeAlarm);`,
  compilerResult: `No errors. Entry is Alarm, the candidate that both arguments fit.`,
  output: `06:55 false`,
  note: `next has the type Alarm, not SnoozeAlarm. Inference chose the more general of the two, and minutes can only be read after a check.`,
  mistakes: [
    `Expecting string | number from two contradictory arguments. If you want a union, write it as the type argument or use two parameters.`,
    `Swapping arguments to get rid of the error. The first candidate changes, the contradiction does not.`
  ],
  edgeCases: [
    `Two sibling classes without a common candidate among the arguments cause an error, even if they have the same base class. The compiler does not search for a base type that nobody passed.`
  ],
  subsections: [
    {
      heading: `2.1 Literals: kept or widened`,
      level: `intermediate`,
      paragraphs: [
        `Pass "north" and the candidate is the literal type "north". Whether it survives depends on the signature. If T stands alone in the return type, the literal is kept and a const variable receives it, whereas a let variable widens it to string. If T appears inside another type, as in T[] or { value: T }, it is widened at once.`,
        `A constraint with primitives changes that. If T extends string, literals are preserved everywhere, because by writing string you indicate that the exact text is of interest.`
      ],
      analogy: `If you tell a tailor "a shirt like this one", he takes the exact colour as a coincidence and offers you others. If you say "colour: exactly this", he goes and fetches the same thread.`,
      wrongCode: `function setting<Value>(value: Value): { value: Value } {
  return { value };
}

const compass = setting("north");
const direction: "north" | "south" = compass.value;`,
      compilerError: `index.ts(6,7): error TS2322: Type 'string' is not assignable to type '"north" | "south"'.`,
      code: `function setting<Value>(value: Value): { value: Value } {
  return { value };
}

function exactSetting<Value extends string | number>(value: Value): { value: Value } {
  return { value };
}

const compass = exactSetting("north");
const direction: "north" | "south" = compass.value;

const volume = setting(3);
volume.value = 11;
console.log(direction, volume.value);`,
      compilerResult: `No errors.`,
      output: `north 11`,
      note: `Widening is a favour in the case of volume: with the literal type 3, no other number could be assigned. Preserve literals only where they carry meaning.`
    },
    {
      heading: `2.2 Unions of literals from a list`,
      level: `advanced`,
      paragraphs: [
        `With T extends string and a parameter of type T[], every element of an array literal is a candidate. Here a union is formed: several literals of the same primitive type are collected rather than played off against each other. That is why oneOf(["draft", "sent"]) can know its exact options.`,
        `Without the constraint the literals widen to string, and the information about the options is gone.`
      ],
      analogy: `For the class photo everyone is named individually on the back. For the statistics, "28 pupils" is enough. Both are correct, but only from the first can you tell who was there.`,
      wrongCode: `function oneOf<Option extends string>(options: Option[]) {
  return (text: string): Option | undefined => options.find((option) => option === text);
}

const parseState = oneOf(["draft", "sent", "paid"]);
const state = parseState("sent");
if (state === "payed") console.log("done");`,
      compilerError: `index.ts(7,5): error TS2367: This comparison appears to be unintentional because the types '"draft" | "sent" | "paid" | undefined' and '"payed"' have no overlap.`,
      code: `function oneOf<Option extends string>(options: Option[]) {
  return (text: string): Option | undefined => options.find((option) => option === text);
}

const parseState = oneOf(["draft", "sent", "paid"]);

for (const text of ["paid", "payed"]) {
  const state = parseState(text);
  console.log(text, state === undefined ? "is no state" : \`is \${state === "paid" ? "final" : "open"}\`);
}`,
      compilerResult: `No errors.`,
      output: `paid is final
payed is no state`,
      note: `TS2367 speaks of types that "have no overlap". It is the typo detector you get for free once the literals are preserved.`
    }
  ]
};

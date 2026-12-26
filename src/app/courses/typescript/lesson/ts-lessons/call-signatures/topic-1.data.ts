import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A call signature is a member without a name`,
  level: `beginner`,
  paragraphs: [
    `Inside an object type each member has a name and a type. A call signature leaves out the name and starts with the parameter list: { (text: string): number }. It says that a value of this type can be called with a string and returns a number. If you put it alone in an object type, it means precisely the same as the arrow form (text: string) => number.`,
    `Note the colon. In an arrow type the return type follows =>, inside an object type it follows a colon, as with methods. Mixing the two is the most common typing error with this syntax, and the compiler answers with a rather unhelpful TS1005 about an expected colon.`,
    `Why does the longer form exist? Because it can stand next to other members. The compiler stores every object type as a set of properties, call signatures, construct signatures and index signatures. The arrow is shorthand for the case where only a single call signature is present.`
  ],
  analogy: `A door handle can be described as "something you press". A door handle with a keyhole and a name plate needs a proper description with several lines, and "can be pressed" is one of them.`,
  wrongCode: `type Metronome = {
  (beat: number): string;
  bpm: number;
};

const tick: Metronome = (beat) => (beat % 4 === 1 ? "TICK" : "tock");`,
  compilerError: `index.ts(6,7): error TS2741: Property 'bpm' is missing in type '(beat: number) => "TICK" | "tock"' but required in type 'Metronome'.`,
  code: `type Metronome = {
  (beat: number): string;
  bpm: number;
};

const tick: Metronome = Object.assign(
  (beat: number) => (beat % 4 === 1 ? "TICK" : "tock"),
  { bpm: 96 },
);

console.log([1, 2, 3, 4, 5].map((beat) => tick(beat)).join(" "));
console.log(tick.bpm, typeof tick);`,
  compilerResult: `No errors.`,
  output: `TICK tock tock tock TICK
96 function`,
  note: `In the wrong version the function itself is fine. The error says that the property bpm is missing, since a plain arrow function does not have one.`,
  mistakes: [
    `Writing an arrow inside the braces: { (beat: number) => string }. Object type members use a colon before the return type.`,
    `Giving the signature a name. { call(beat: number): string } describes an object with a method named call, which you cannot call directly.`
  ],
  edgeCases: [
    `At runtime there is no special kind of value here. typeof gives "function", and the additional members are ordinary properties on it.`
  ],
  subsections: [
    {
      heading: `1.1 Choosing between the arrow and the braces`,
      level: `beginner`,
      paragraphs: [
        `Use the arrow whenever the call is all you need. It is shorter, it reads well in parameter lists, and everybody knows it. Switch to the braces once you need a second member: a property, a method, another call signature.`,
        `An interface with one call signature is equally valid. Teams sometimes prefer it because the interface keeps its name in error messages and can carry a doc comment on the signature. Linters often suggest the arrow for the single case.`
      ],
      analogy: `For one apple you do not need a crate. Once there are apples, pears and a receipt, the crate makes sense.`,
      wrongCode: `interface Rounding {
  (amount: number): number;
}

const toCents: Rounding = (amount) => amount.toFixed(2);`,
      compilerError: `index.ts(5,39): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `type RoundingArrow = (amount: number) => number;

interface Rounding {
  /** Rounds to a payable amount. */
  (amount: number): number;
}

const toCents: Rounding = (amount) => Math.round(amount * 100) / 100;
const toFiveCents: RoundingArrow = (amount) => Math.round(amount * 20) / 20;

const checkout = (total: number, round: Rounding): string => round(total).toFixed(2);
console.log(checkout(7.3349, toCents));
console.log(checkout(7.3349, toFiveCents));`,
      compilerResult: `No errors. toFiveCents was declared with the arrow type and is accepted where Rounding is expected.`,
      output: `7.33
7.35`,
      note: `Parameter names in a signature are documentation. An implementation may use other names, and it may leave out trailing parameters it does not need.`
    },
    {
      heading: `1.2 Not everything with a method is callable`,
      level: `beginner`,
      paragraphs: [
        `An object type without a call signature cannot be called, however many methods it has. The compiler reports TS2349, "This expression is not callable", and adds that the type has no call signatures. You meet this message when you call a namespace import, a class without new, or an object whose function hides one level deeper.`,
        `Read the second line of the error. It names the type the compiler saw, and that is usually enough to find the missing property access.`
      ],
      analogy: `A drawer full of whistles does not make a sound when you blow into the drawer.`,
      wrongCode: `const gong = {
  strike(times: number): string {
    return "bong ".repeat(times).trim();
  },
};

console.log(gong(3));`,
      compilerError: `index.ts(7,13): error TS2349: This expression is not callable.
  Type '{ strike(times: number): string; }' has no call signatures.`,
      code: `interface Gong {
  (times: number): string;
  strike(times: number): string;
}

function createGong(sound: string): Gong {
  const strike = (times: number): string => Array(times).fill(sound).join(" ");
  return Object.assign(strike, { strike });
}

const gong = createGong("bong");
console.log(gong(3));
console.log(gong.strike(1));`,
      compilerResult: `No errors.`,
      output: `bong bong bong
bong`,
      note: `Offering both forms, as this gong does, eases the change from one API style to the other. Remove the old one after a while, otherwise people ask which is right.`
    }
  ]
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Several return statements`,
  level: `intermediate`,
  paragraphs: [
    `A function without a declared return type is treated like a big ternary. All return expressions are candidates. If the end of the function can be reached, undefined joins them.`,
    `Two literal results give a union of literals, for instance "even" | "odd". That is handy for small helpers. Two object shapes give a union of objects, again with the completed properties.`,
    `The danger is that the union grows silently. A colleague adds a branch that returns null, the function still compiles, and in five other files errors appear. The declared return type keeps the discussion inside the function.`
  ],
  analogy: `A restaurant whose menu is written by looking into the pots each evening has no wrong menu. But regular guests would like to know beforehand whether there will be fish.`,
  wrongCode: `function parkingFee(hours: number) {
  if (hours > 24) return null;
  if (hours <= 1) return 0;
  return hours * 2.5;
}

console.log(parkingFee(3).toFixed(2));`,
  compilerError: `index.ts(7,13): error TS2531: Object is possibly 'null'.`,
  code: `type Fee = { kind: "amount"; euros: number } | { kind: "tow" };

function parkingFee(hours: number): Fee {
  if (hours > 24) return { kind: "tow" };
  return { kind: "amount", euros: hours <= 1 ? 0 : hours * 2.5 };
}

for (const hours of [1, 3, 30]) {
  const fee = parkingFee(hours);
  console.log(hours, fee.kind === "amount" ? fee.euros.toFixed(2) : "towed away");
}`,
  compilerResult: `No errors.`,
  output: `1 0.00
3 7.50
30 towed away`,
  note: `Null could mean "free", "unknown" or "too late". The tagged version says which one it is.`,
  mistakes: [
    `Leaving a public function with three different return shapes to inference.`,
    `Returning undefined in one place, null in another and false in a third. The union has them all, and the caller has to deal with all of them.`
  ],
  edgeCases: [
    `For async functions the candidates are combined within the Promise, so you get Promise<string | number> and not a union of two promises.`
  ],
  subsections: [
    {
      heading: `4.1 Subclasses among the results`,
      level: `intermediate`,
      paragraphs: [
        `If one return gives a derived class and another its base class, the base class remains. The caller can no longer see that there might be a more special object.`,
        `If you want to keep the information, declare the union yourself. A declared union type is not reduced in this way. It says to the reader that both cases are of interest.`
      ],
      analogy: `If the hotel says "a room, or a suite if one is free", the booking confirmation says "a room". A suite is a room, too. If you care, have the word put into the confirmation.`,
      wrongCode: `class Pass {
  constructor(readonly days: number) {}
}
class SeasonPass extends Pass {
  readonly locker = "L-12";
}

function buy(days: number) {
  if (days > 90) return new SeasonPass(days);
  return new Pass(days);
}

console.log(buy(120).locker);`,
      compilerError: `index.ts(13,22): error TS2339: Property 'locker' does not exist on type 'Pass'.`,
      code: `class Pass {
  constructor(readonly days: number) {}
}
class SeasonPass extends Pass {
  readonly locker = "L-12";
}

function buy(days: number): Pass | SeasonPass {
  if (days > 90) return new SeasonPass(days);
  return new Pass(days);
}

const pass = buy(120);
console.log(pass instanceof SeasonPass ? \`locker \${pass.locker}\` : "no locker");`,
      compilerResult: `No errors.`,
      output: `locker L-12`,
      note: `instanceof works in the first version too. The point of the declared union is to tell callers that the check is worthwhile.`
    },
    {
      heading: `4.2 Results that share a tag`,
      level: `advanced`,
      paragraphs: [
        `Object literals in return statements can form a discriminated union without a declared type, if the tag keeps its literal type. A return position widens the text inside an object to string, though. as const on the tag, or on the whole object, prevents this.`,
        `For internal helpers it saves a type declaration. For everything that is exported, I prefer to write the union down, as in the parking example above.`
      ],
      analogy: `Two parcels with coloured stickers can be told apart as long as the colours do not fade. as const is the varnish on top.`,
      wrongCode: `function readScale(text: string) {
  const grams = Number(text);
  if (Number.isNaN(grams)) return { ok: "no", reason: \`"\${text}" is no weight\` };
  return { ok: "yes", grams };
}

const result = readScale("250");
const grams: number = result.ok === "yes" ? result.grams : 0;`,
      compilerError: `index.ts(8,7): error TS2322: Type 'number | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.`,
      code: `function readScale(text: string) {
  const grams = Number(text);
  if (Number.isNaN(grams)) return { ok: false, reason: \`"\${text}" is no weight\` } as const;
  return { ok: true, grams } as const;
}

for (const text of ["250", "heavy"]) {
  const result = readScale(text);
  console.log(result.ok ? result.grams * 2 : result.reason);
}`,
      compilerResult: `No errors.`,
      output: `500
"heavy" is no weight`,
      note: `In the wrong version ok is a string in both shapes, so testing it does not separate them.`
    }
  ]
};

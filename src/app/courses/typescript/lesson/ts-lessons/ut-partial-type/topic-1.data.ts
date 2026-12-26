import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What Partial<Type> gives you`,
  level: `beginner`,
  paragraphs: [
    `Take a type with four required properties and wrap it in Partial. The result has the same four names with the same value types, and none of them has to be present. An empty object fits. So does an object with one property, or with all four.`,
    `The checker treats the two as separate types that happen to be related. A complete value can go wherever the partial one is expected, because having everything satisfies a type that asks for nothing. The other direction is refused, since a property you were promised might not be there.`,
    `Spreading a partial over a complete object brings you back to the complete type. That single move, complete plus partial gives complete, is the backbone of most code in this lesson.`
  ],
  analogy: `A museum prints a label form with three lines. The curator hands in a form with only the date corrected. It is recognisably the same form, but you would not hang it next to the painting.`,
  wrongCode: `interface Exhibit {
  title: string;
  artist: string;
  year: number;
}

const correction: Partial<Exhibit> = { year: 1911 };
const label: Exhibit = correction;`,
  compilerError: `index.ts(8,7): error TS2322: Type 'Partial<Exhibit>' is not assignable to type 'Exhibit'.
  Types of property 'title' are incompatible.
    Type 'string | undefined' is not assignable to type 'string'.
      Type 'undefined' is not assignable to type 'string'.`,
  code: `interface Exhibit {
  title: string;
  artist: string;
  year: number;
}

const onDisplay: Exhibit = { title: "Harbour at Dusk", artist: "R. Vane", year: 1910 };
const correction: Partial<Exhibit> = { year: 1911 };
const corrected: Exhibit = { ...onDisplay, ...correction };
const alsoFine: Partial<Exhibit> = onDisplay;

console.log(corrected);
console.log(Object.keys(alsoFine).length);`,
  compilerResult: `No errors.`,
  output: `{ title: 'Harbour at Dusk', artist: 'R. Vane', year: 1911 }
3`,
  note: `Making the properties of Exhibit optional would silence the error too. It would also force every reader of an Exhibit to handle a missing title forever.`,
  mistakes: [
    `Marking properties optional on the main interface because one form needs it. Keep the main type strict and derive the loose one.`,
    `Expecting Partial to demand at least one property. An empty object is always accepted.`
  ],
  edgeCases: [
    `A type in which every property is optional is called a weak type. The compiler rejects a value that shares no property at all with it, which catches a few mix-ups that plain structural matching would let pass.`
  ],
  subsections: [
    {
      heading: `1.1 A hand-written optional copy drifts`,
      level: `beginner`,
      paragraphs: [
        `Nothing stops you from writing the second interface yourself with question marks everywhere. It works on the day you write it. Three weeks later someone adds a field to the main type, the copy sits in another file, and the two quietly disagree.`,
        `Partial cannot drift, because there is only one list of properties and the optional version is computed from it each time the program is checked.`
      ],
      analogy: `Two people keep the same phone list on paper. A colleague changes number, one sheet gets corrected, and from then on the lists agree only by luck.`,
      wrongCode: `interface Loaf {
  flour: string;
  grams: number;
  sourdough: boolean;
}

interface LoafChange {
  flour?: string;
  grams?: number;
}

const change: LoafChange = { grams: 750, sourdough: true };`,
      compilerError: `index.ts(12,42): error TS2322: Type '{ grams: number; sourdough: boolean; }' is not assignable to type 'LoafChange'.
  Object literal may only specify known properties, and 'sourdough' does not exist in type 'LoafChange'.`,
      code: `interface Loaf {
  flour: string;
  grams: number;
  sourdough: boolean;
}

type LoafChange = Partial<Loaf>;

const change: LoafChange = { grams: 750, sourdough: true };
const rye: Loaf = { flour: "rye", grams: 500, sourdough: false };

console.log({ ...rye, ...change });`,
      compilerResult: `No errors.`,
      output: `{ flour: 'rye', grams: 750, sourdough: true }`,
      note: `An alias such as LoafChange is worth the extra line. It names the purpose, and you can tighten it later without touching the callers.`
    },
    {
      heading: `1.2 Missing is allowed, wrong is not`,
      level: `beginner`,
      paragraphs: [
        `Leaving a property out is the main freedom you gain. If you do supply it, the value still has to match the original type. Partial is as strict about values as the type it came from.`,
        `Reading is where the price shows up. The property type now includes undefined, so arithmetic and method calls need a check first.`
      ],
      analogy: `On a customs form you may leave the "other goods" line blank. You may not draw a picture of a horse in the box for weight.`,
      wrongCode: `interface Broadcast {
  show: string;
  minutes: number;
}

const edit: Partial<Broadcast> = { minutes: "ninety" };

function withAds(change: Partial<Broadcast>): number {
  return change.minutes + 5;
}`,
      compilerError: `index.ts(6,36): error TS2322: Type 'string' is not assignable to type 'number'.
index.ts(9,10): error TS18048: 'change.minutes' is possibly 'undefined'.`,
      code: `interface Broadcast {
  show: string;
  minutes: number;
}

function withAds(change: Partial<Broadcast>, planned: number): number {
  return (change.minutes ?? planned) + 5;
}

console.log(withAds({ minutes: 90 }, 60));
console.log(withAds({ show: "Night Mail" }, 60));`,
      compilerResult: `No errors.`,
      output: `95
65`,
      note: `Prefer ?? over || for the fallback. With || a legitimate 0 would be replaced as well.`
    }
  ]
};

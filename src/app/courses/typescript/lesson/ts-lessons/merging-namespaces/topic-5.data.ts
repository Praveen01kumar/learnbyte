import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Which declarations may share a name`,
  level: `advanced`,
  paragraphs: [
    `Behind all these cases is one principle. A declaration can create up to three things under a name: a type, a value, and a namespace, meaning something that can stand left of a dot in a type path. Different kinds coexist. Two declarations that both create a value collide, unless the language has a merging rule for that pair.`,
    `The table shows what each declaration creates. An interface or alias creates only a type, so it goes with nearly everything. A const creates only a value. Class and enum create a type and a value at once.`,
    `A namespace counts as a value only when it has code in it. That is why the same line can be legal or illegal depending on what is between the braces.`
  ],
  analogy: `In a village one woman can be the baker, the mayor and the choir leader. Two mayors at the same time do not work, unless the law describes how they share the office.`,
  diagram: `declaration            type   value   namespace
interface, type alias   x
const, let, function           x
class, enum             x      x
namespace (types only)                  x
namespace (with code)          x        x

namespace with code merges with: namespace, function, class, enum`,
  wrongCode: `const compass = { north: 0 };

namespace compass {
  export const south = 180;
}`,
  compilerError: `index.ts(1,7): error TS2451: Cannot redeclare block-scoped variable 'compass'.
index.ts(3,11): error TS2451: Cannot redeclare block-scoped variable 'compass'.`,
  code: `const compass = { north: 0, south: 180 };

namespace compass {
  export type Heading = keyof typeof compass;
}

function turn(heading: compass.Heading): string {
  return \`\${heading} is \${compass[heading]} degrees\`;
}

console.log(turn("south"));`,
  compilerResult: `No errors. The namespace holds only a type, so the const is the only value called compass.`,
  output: `south is 180 degrees`,
  note: `When you meet a duplicate name error, ask what each side creates. Two values without a merging rule is the usual answer.`,
  mistakes: [
    `Learning the allowed pairs by heart. The three columns are easier to remember and explain all of them.`,
    `Being puzzled that adding one exported constant to a type-only namespace breaks a line that was fine for months.`
  ],
  edgeCases: [
    `Two classes with the same name never merge. To add methods to a class from outside you combine it with an interface, and then you owe the implementation.`
  ],
  subsections: [
    {
      heading: `5.1 An interface with a value companion`,
      level: `intermediate`,
      paragraphs: [
        `An interface and a namespace with code can share a name, as one creates a type and the other a value. The namespace then acts as a home for constructors and checks: Coordinates.parse returns a Coordinates.`,
        `People who come from Scala call this a companion object. It lets you keep plain data objects without a class and still have an obvious place for the functions that go with them.`
      ],
      analogy: `A driving licence is a card, and "the licence office" is where cards are issued and checked. In conversation both are called "the licence", and it is clear which one you queue for.`,
      wrongCode: `interface Interval {
  from: number;
  to: number;
}

const lunch = new Interval(12, 13);`,
      compilerError: `index.ts(6,19): error TS2693: 'Interval' only refers to a type, but is being used as a value here.`,
      code: `interface Interval {
  from: number;
  to: number;
}

namespace Interval {
  export function of(from: number, to: number): Interval {
    if (to < from) throw new Error("An interval cannot end before it starts");
    return { from, to };
  }
  export function overlap(a: Interval, b: Interval): boolean {
    return a.from < b.to && b.from < a.to;
  }
}

const lunch = Interval.of(12, 13);
const meeting: Interval = { from: 12.5, to: 14 };
console.log(Interval.overlap(lunch, meeting));`,
      compilerResult: `No errors.`,
      output: `true`,
      note: `Nothing forces callers through Interval.of. An object literal with the right shape is still accepted, as the meeting shows.`
    },
    {
      heading: `5.2 Exporting a merged pair`,
      level: `advanced`,
      paragraphs: [
        `Export and import work on names, not on declarations. If you export a merged name, all its meanings go out together, and one import brings them all in. Both halves have to agree on it: either both carry export or neither does.`,
        `If they disagree you get TS2395, which speaks of individual declarations in a merged declaration. The wording is clumsy, the fix is one keyword.`
      ],
      analogy: `A pair of gloves goes over the counter as one item. If the left one is for sale and the right one is not, the cashier will want to talk to you.`,
      wrongCode: `// file: sail.ts
export function hoist(metres: number): string {
  return \`\${metres} m of canvas\`;
}

namespace hoist {
  export const maxWind = 7;
}
// file: index.ts
import { hoist } from "./sail.js";
console.log(hoist(9));`,
      compilerError: `sail.ts(1,17): error TS2395: Individual declarations in merged declaration 'hoist' must be all exported or all local.
sail.ts(5,11): error TS2395: Individual declarations in merged declaration 'hoist' must be all exported or all local.`,
      code: `// file: sail.ts
export function hoist(metres: number, crew: hoist.Crew): string {
  return \`\${crew.skipper} hoists \${metres} m, max wind \${hoist.maxWind}\`;
}

export namespace hoist {
  export interface Crew {
    skipper: string;
  }
  export const maxWind = 7;
}
// file: index.ts
import { hoist } from "./sail.js";

const crew: hoist.Crew = { skipper: "Annika" };
console.log(hoist(9, crew));`,
      compilerResult: `No errors.`,
      output: `Annika hoists 9 m, max wind 7`,
      note: `The same trick explains how a CommonJS package can export a function and still offer types: its declaration file merges the function with a namespace and exports the name once.`
    }
  ]
};

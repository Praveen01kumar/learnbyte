import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Keeping any under control`,
  level: `intermediate`,
  paragraphs: [
    `No migration works without any. You will meet functions whose input nobody can explain today, and it is reasonable to mark them and go on. The danger is not the single any. The danger is that it looks like all the others, spreads into everything it touches, and is never seen again.`,
    `So follow three rules. An any must be visible: write it down, do not let it arise by inference. It must be small: put it on one parameter or one variable, not on a whole object that is passed around. And it must be temporary, which means that somebody can count it.`,
    `When you know nothing about a value and want to be safe, unknown is the better mark. It forces the next person to check. any is for code which must continue to run unchanged until somebody has time.`
  ],
  analogy: `Builders put orange tape around a hole in the floor. The hole is still there, but nobody falls into it, and at the end of the day somebody counts the tapes.`,
  wrongCode: `function parseTicket(raw: any) {
  return raw.customer;
}

const customer = parseTicket({ customr: { city: "Turin" } });
const city = customer.city;
console.log(city);`,
  compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'city')`,
  code: `interface Customer {
  city: string;
}

function parseTicket(raw: unknown): Customer {
  if (
    typeof raw === "object" && raw !== null && "customer" in raw &&
    typeof raw.customer === "object" && raw.customer !== null &&
    "city" in raw.customer && typeof raw.customer.city === "string"
  ) {
    return { city: raw.customer.city };
  }
  throw new Error("ticket without a customer city");
}

console.log(parseTicket({ customer: { city: "Turin" } }).city);
try {
  parseTicket({ customr: { city: "Turin" } });
} catch (error) {
  console.log(error instanceof Error ? error.message : "unknown problem");
}`,
  compilerResult: `No errors.`,
  output: `Turin
ticket without a customer city`,
  note: `In the wrong version three lines are untyped, although any was written once. That is what spreading looks like.`,
  mistakes: [
    `Turning noImplicitAny off for the whole project because one folder is difficult. Everybody's new code loses the check as well.`,
    `Replacing any by unknown with a script. It produces hundreds of errors in code nobody wanted to touch, and people answer with assertions.`
  ],
  edgeCases: [
    `An any that comes from JSON.parse, from a catch clause without useUnknownInCatchVariables or from an untyped package is not visible in your source. Give such values a type on the line where they arrive.`
  ],
  subsections: [
    {
      heading: `5.1 A placeholder you can count`,
      level: `intermediate`,
      paragraphs: [
        `Give your debt a name. An alias such as TODO_TYPE is any under the surface, but a search finds each use, and it says that somebody intended to come back. You can go one step further and let the alias carry a hint about what is expected.`,
        `The same idea applies to errors you cannot fix today. The comment @ts-expect-error with a reason suppresses one error and reports itself with TS2578 once it is no longer needed. In a migration this is a real advantage: when a dependency gets its types, the superfluous comments show up on their own.`
      ],
      analogy: `Lending money without a note is how you forget it. With a note in the drawer you may still be generous, and you know the sum.`,
      wrongCode: `type TODO_TYPE<Hint extends string> = any;

function laceColour(order: TODO_TYPE<"order from the old shop">): string {
  return order.lace ?? "black";
}

// @ts-expect-error the old signature took no argument
console.log(laceColour({ lace: "red" }));`,
      compilerError: `index.ts(7,1): error TS2578: Unused '@ts-expect-error' directive.`,
      code: `// any on purpose: this alias marks debt from the migration
type TODO_TYPE<Hint extends string> = any;

function laceColour(order: TODO_TYPE<"order from the old shop">): string {
  return order.lace ?? "black";
}

const source = laceColour.toString() + "function a(x: TODO_TYPE<'x'>) {} let b: TODO_TYPE<'y'>;";
const debts = source.match(/TODO_TYPE</g)?.length ?? 0;
console.log(laceColour({ lace: "red" }), "| open debts in the sample:", debts);`,
      compilerResult: `No errors.`,
      output: `red | open debts in the sample: 2`,
      note: `The function text at runtime contains no TODO_TYPE, since types are erased. The count of two comes from the sample string. In a project you run such a search over the .ts files.`
    },
    {
      heading: `5.2 One wrapper per untyped package`,
      level: `intermediate`,
      paragraphs: [
        `For packages without types, look for an @types package first. If there is none, you can declare the module yourself, which the lesson on ambient modules explains. During a migration there is a quicker way with a longer benefit: import the package in one file only, and let that file export typed functions for the three things you use.`,
        `The rest of the application never sees the untyped values. If types appear later, or you replace the package, one file changes. In the example leather-calc plays the untyped package, and the wrapper checks what it returns before giving it a type.`
      ],
      analogy: `Only one person in the office speaks to the supplier who writes his invoices by hand. Everybody else gets a tidy table.`,
      code: `// file: leather-calc.js
export function calc(mode, args) {
  if (mode === "area") return args.w * args.h;
  return String(args.w) + "x" + String(args.h);
}
// file: leather.ts
import { calc } from "./leather-calc.js";

const callUntyped: (mode: string, args: object) => unknown = calc;

export function leatherArea(width: number, height: number): number {
  const area = callUntyped("area", { w: width, h: height });
  if (typeof area !== "number" || Number.isNaN(area)) {
    throw new TypeError(\`leather-calc returned \${String(area)}\`);
  }
  return area;
}
// file: index.ts
import { leatherArea } from "./leather.js";

console.log(leatherArea(12, 8.5));`,
      compilerResult: `No errors.`,
      output: `102`,
      note: `A lint rule that forbids importing the package anywhere else keeps the wrapper honest. In ESLint this is no-restricted-imports.`
    }
  ]
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. satisfies as a precise context`,
  level: `advanced`,
  paragraphs: [
    `as const keeps everything and checks nothing. A typo in a property name is preserved just as faithfully as the rest. satisfies takes the opposite approach: it checks the value against a type, and because this type is a context, it also influences how literals are inferred.`,
    `If the target type contains a union of literals in one place, the literal is kept there. If it only says string, the value is widened as usual. So with satisfies you get precision exactly where the target type is interested in it.`,
    `Properties remain changeable, in contrast to as const. That makes satisfies a good fit for tables whose structure is fixed but whose values may be adjusted.`
  ],
  analogy: `A spelling checker reads your letter and marks mistakes. It does not replace the letter by a standard text, and it does not lock the file.`,
  wrongCode: `type Align = "start" | "end";

const columns = {
  price: { align: "end", width: 8 },
  name: { align: "centre", width: 30 },
} satisfies Record<string, { align: Align; width: number }>;`,
  compilerError: `index.ts(5,11): error TS2322: Type '"centre"' is not assignable to type 'Align'.`,
  code: `type Align = "start" | "end";

const columns = {
  price: { align: "end", width: 8 },
  name: { align: "start", width: 14 },
} satisfies Record<string, { align: Align; width: number }>;

function cell(text: string, { align, width }: { align: Align; width: number }): string {
  return align === "end" ? text.padStart(width, ".") : text.padEnd(width, ".");
}

columns.price.width = 10;
console.log(cell("Brass lamp", columns.name) + cell("48.00", columns.price));`,
  compilerResult: `No errors. columns.price is known, and a misspelled column name would be an error.`,
  output: `Brass lamp.........48.00`,
  note: `The invalid word "centre" is reported in the line where it stands and not at the first use of the table.`,
  mistakes: [
    `Expecting satisfies Record<string, string> to keep the literals. string is not interested in the exact text, so the values are widened.`,
    `Replacing satisfies with an annotation "because it is shorter", and losing the names of the columns.`
  ],
  edgeCases: [
    `satisfies is erased. The value is not checked at run time, so it is no replacement for validating external data.`
  ],
  subsections: [
    {
      heading: `5.1 as const satisfies`,
      level: `advanced`,
      paragraphs: [
        `The two can be combined, and the order is fixed: first as const, then satisfies. The value keeps its exact and readonly type, and is checked against the target.`,
        `One detail matters for lists. The target must be a readonly array type, otherwise a readonly tuple is not accepted. For objects this does not matter, since readonly properties are assignable to changeable ones.`
      ],
      analogy: `First you press the leaf, then you compare it with the picture in the field guide. The other way round you would be comparing something that is still moving.`,
      wrongCode: `interface Shortcut {
  keys: string;
  action: string;
}

const shortcuts = [
  { keys: "ctrl+s", action: "save" },
  { keys: "ctrl+z", action: "undo" },
] as const satisfies Shortcut[];`,
      compilerError: `index.ts(9,22): error TS1360: Type 'readonly [{ readonly keys: "ctrl+s"; readonly action: "save"; }, { readonly keys: "ctrl+z"; readonly action: "undo"; }]' does not satisfy the expected type 'Shortcut[]'.
  The type 'readonly [{ readonly keys: "ctrl+s"; readonly action: "save"; }, { readonly keys: "ctrl+z"; readonly action: "undo"; }]' is 'readonly' and cannot be assigned to the mutable type 'Shortcut[]'.`,
      code: `interface Shortcut {
  keys: string;
  action: string;
}

const shortcuts = [
  { keys: "ctrl+s", action: "save" },
  { keys: "ctrl+z", action: "undo" },
] as const satisfies readonly Shortcut[];

type Action = (typeof shortcuts)[number]["action"];

const labels: Record<Action, string> = { save: "Save file", undo: "Undo last step" };
for (const { keys, action } of shortcuts) {
  console.log(keys, "=", labels[action]);
}`,
      compilerResult: `No errors.`,
      output: `ctrl+s = Save file
ctrl+z = Undo last step`,
      note: `If a third shortcut is added, the Record of labels complains until it has a text. That is the chain you want.`
    },
    {
      heading: `5.2 Choosing between the tools`,
      level: `advanced`,
      paragraphs: [
        `Four tools lead to similar results, and their differences are easy to list. An annotation checks and replaces the type by the declared one. satisfies checks and keeps the inferred type. as const keeps everything and checks nothing. A const type parameter moves the decision to the function.`,
        `My order of questions is this. Do others need to know the declared type? Then annotate. Do I need the exact names or values? Then satisfies, with as const if the values matter too. Is it a helper that many people call? Then the signature should do the work.`
      ],
      analogy: `A ruler, a stencil, a photograph and a camera with a good automatic mode. All four have to do with exactness, and yet you would not hand any of them to someone who asked for another.`,
      wrongCode: `type Level = "low" | "high";

const annotated: Record<string, Level> = { pump: "high" };
const satisfied = { pump: "high" } satisfies Record<string, Level>;

const a: "high" = annotated.pump;
const b: "high" = satisfied.pump;
const c = satisfied.fan;`,
      compilerError: `index.ts(6,7): error TS2322: Type 'Level' is not assignable to type '"high"'.
  Type '"low"' is not assignable to type '"high"'.
index.ts(8,21): error TS2339: Property 'fan' does not exist on type '{ pump: "high"; }'.`,
      code: `type Level = "low" | "high";

const annotated: Record<string, Level> = { pump: "high" };
const satisfied = { pump: "high" } satisfies Record<string, Level>;
const constant = { pump: "high" } as const;

annotated.fan = "low";
const fromSatisfied: "high" = satisfied.pump;
const fromConstant: "high" = constant.pump;

console.log(Object.keys(annotated));
console.log(fromSatisfied === fromConstant);`,
      compilerResult: `No errors.`,
      output: `[ 'pump', 'fan' ]
true`,
      note: `Only the annotated version can take a new key. What looks like a weakness is precisely right for a dictionary that grows.`
    }
  ]
};

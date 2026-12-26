import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. String enum, literal union or both`,
  level: `advanced`,
  paragraphs: [
    `A union such as "single" | "double" gives you completion, typo protection and exhaustive checks, with no import and no generated code. It is what many teams use by default. The string enum adds a runtime list, one place for the value, and a name that differs from the value.`,
    `Ask three questions. Does the code need the list at runtime? Do the values look different from the names you want in code? Will the values be used in many files? Three times no means a union. If the answers are mostly yes, an enum pays for itself, or an object with as const if your build cannot emit enums.`,
    `Whatever you pick, error messages improve compared with string. The compiler can say what is wrong instead of shrugging at any text.`
  ],
  analogy: `For a weekend trip a list on a scrap of paper is enough. For moving house you want numbered boxes and an inventory. Nobody argues that one of the two is wrong in general.`,
  code: `type BedKind = "single" | "double";

enum RateCode {
  Weekend = "WKND",
  LongStay = "LSTAY7",
}

function quote(bed: BedKind, rate: RateCode): string {
  return \`\${bed} bed, code \${rate}\`;
}

console.log(quote("double", RateCode.LongStay));`,
  compilerResult: `No errors.`,
  emittedJs: `var RateCode;
(function (RateCode) {
    RateCode["Weekend"] = "WKND";
    RateCode["LongStay"] = "LSTAY7";
})(RateCode || (RateCode = {}));
function quote(bed, rate) {
    return \`\${bed} bed, code \${rate}\`;
}
console.log(quote("double", RateCode.LongStay));`,
  output: `double bed, code LSTAY7`,
  note: `The bed kind explains itself, so a union is enough. "LSTAY7" does not, and that is where an enum name helps.`,
  mistakes: [
    `Creating an enum for two values that are used in a single function. A union or even a boolean says it faster.`,
    `Converting back and forth between an enum and a union of the same values in the same program. Pick one for each concept.`
  ],
  edgeCases: [
    `An enum adds a small object to the bundle, a union adds nothing. With hundreds of generated enums the difference becomes visible.`
  ],
  subsections: [
    {
      heading: `6.1 What the compiler writes`,
      level: `intermediate`,
      paragraphs: [
        `The output for a string enum is plainer than for a numeric one: one assignment per member, name to value. There is no reverse entry, because a value could then collide with a name.`,
        `Uses of a member remain property reads in the output, HullPart.Keel, unless the enum is declared const. Everything you do with the object at runtime rests on these few lines.`
      ],
      analogy: `A one-way street sign points in one direction. If you want to drive back, you need another street, and the city did not build it for you.`,
      wrongCode: `enum HullPart {
  Keel = "keel-01",
  Mast = "mast-02",
}

console.log(HullPart["keel-01"]);`,
      compilerError: `index.ts(6,13): error TS7053: Element implicitly has an 'any' type because expression of type '"keel-01"' can't be used to index type 'typeof HullPart'.
  Property 'keel-01' does not exist on type 'typeof HullPart'.`,
      code: `enum HullPart {
  Keel = "keel-01",
  Mast = "mast-02",
}

function nameOf(part: HullPart): string {
  return Object.keys(HullPart)[Object.values(HullPart).indexOf(part)];
}

console.log(HullPart);
console.log(nameOf(HullPart.Mast));`,
      compilerResult: `No errors.`,
      emittedJs: `var HullPart;
(function (HullPart) {
    HullPart["Keel"] = "keel-01";
    HullPart["Mast"] = "mast-02";
})(HullPart || (HullPart = {}));
function nameOf(part) {
    return Object.keys(HullPart)[Object.values(HullPart).indexOf(part)];
}
console.log(HullPart);
console.log(nameOf(HullPart.Mast));`,
      output: `{ Keel: 'keel-01', Mast: 'mast-02' }
Mast`,
      note: `Needing the name of a member at runtime is rare. For user-facing text use a label table and leave this trick to debugging tools.`
    },
    {
      heading: `6.2 A generic reader for all your enums`,
      level: `advanced`,
      paragraphs: [
        `After the third hand-written parser you will want one that works for all string enums. The input is the enum object, the output is a function that knows the exact member type.`,
        `The generic parameter E stands for the member type here, and the object is described as Record<string, E>. TypeScript infers E from the argument, so no assertion is needed anywhere.`
      ],
      analogy: `A key cutter has one machine. You clamp in your own key, and what comes out fits your door and not the neighbour's.`,
      wrongCode: `function readerFor<E extends string>(source: Record<string, E>): (text: string) => E | undefined {
  return (text) => Object.values(source).find((value) => value === text);
}

enum Metal {
  Zinc = "zinc",
  Lead = "lead",
}

const readMetal = readerFor(Metal);
const metal: Metal = readMetal("zinc");`,
      compilerError: `index.ts(11,7): error TS2322: Type 'Metal | undefined' is not assignable to type 'Metal'.
  Type 'undefined' is not assignable to type 'Metal'.`,
      code: `function readerFor<E extends string>(source: Record<string, E>): (text: string) => E | undefined {
  const byText = new Map<string, E>(Object.values(source).map((value) => [value, value]));
  return (text) => byText.get(text);
}

enum Metal {
  Zinc = "zinc",
  Lead = "lead",
}

const readMetal = readerFor(Metal);
const metal: Metal = readMetal("lead") ?? Metal.Zinc;

console.log(metal);
console.log(readMetal("gold"));`,
      compilerResult: `No errors.`,
      output: `lead
undefined`,
      note: `The wrong version forgets that unknown text gives undefined. The compiler reminds you, and that is the whole point of returning it.`
    }
  ]
};

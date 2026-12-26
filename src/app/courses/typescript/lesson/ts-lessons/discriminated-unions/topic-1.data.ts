import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. The tag that tells variants apart`,
  level: `beginner`,
  paragraphs: [
    `A discriminated union consists of object types that share one property, and this property has a different literal type in each of them. It is called the discriminant, or simply the tag. Common names are kind, type and status. The name has no special meaning for the compiler.`,
    `When you compare the tag with a literal, the checker goes through the members and drops those whose tag cannot have this value. What is left is a smaller union, often a single type, and with it all of that type's properties become accessible.`,
    `The compiler finds the discriminant by itself. A property counts as one if it exists in every member and at least one member gives it a literal type. You do not declare anything, you only have to be consistent with the name.`
  ],
  analogy: `Hotel room keys have a coloured tag. Blue opens rooms with a bath, green opens rooms with a kitchen. The receptionist looks at the colour and knows what to say about the room without walking up the stairs.`,
  wrongCode: `interface Repair {
  kind: "repair";
  bike: string;
  parts: string[];
}
interface Rental {
  kind: "rental";
  bike: string;
  days: number;
}

function invoiceLine(job: Repair | Rental): string {
  return \`\${job.bike} for \${job.days} days\`;
}`,
  compilerError: `index.ts(13,33): error TS2339: Property 'days' does not exist on type 'Repair | Rental'.
  Property 'days' does not exist on type 'Repair'.`,
  code: `interface Repair {
  kind: "repair";
  bike: string;
  parts: string[];
}
interface Rental {
  kind: "rental";
  bike: string;
  days: number;
}

function invoiceLine(job: Repair | Rental): string {
  if (job.kind === "rental") {
    return \`\${job.bike} for \${job.days} days\`;
  }
  return \`\${job.bike}, \${job.parts.length} new parts\`;
}

console.log(invoiceLine({ kind: "rental", bike: "Tandem", days: 2 }));
console.log(invoiceLine({ kind: "repair", bike: "Folding 20", parts: ["chain", "saddle"] }));`,
  compilerResult: `No errors.`,
  output: `Tandem for 2 days
Folding 20, 2 new parts`,
  note: `Type job.kind === " in your editor and it offers the two words. That list is a good way to check that the union is what you think it is.`,
  mistakes: [
    `Typing the tag as string. Every variant then matches every comparison, and nothing narrows.`,
    `Giving the tag a different name in each variant, such as repairKind and rentalKind. There is no shared property left to compare.`
  ],
  edgeCases: [
    `The tag is real data. It exists at runtime, is printed in logs and survives JSON, unlike the names of the interfaces.`
  ],
  subsections: [
    {
      heading: `1.1 What can serve as a tag`,
      level: `beginner`,
      paragraphs: [
        `Strings are the usual choice because they read well in logs. Numbers, booleans, enum members, null and undefined work too. A result type with ok: true and ok: false is a discriminated union with a boolean tag.`,
        `One type can also cover several values. A variant with status: 500 | 503 is chosen by a comparison with either of the two. What does not work is a range: status >= 500 is not a comparison with a literal, and the compiler learns nothing from it.`
      ],
      analogy: `Traffic lights use three colours and no numbers. They could use numbers. What matters is that all the drivers can tell the signals apart at a glance.`,
      wrongCode: `type Reply =
  | { status: 200; body: string }
  | { status: 404 }
  | { status: 500 | 503; retryAfter: number };

function wait(reply: Reply): number {
  return reply.status >= 500 ? reply.retryAfter : 0;
}`,
      compilerError: `index.ts(7,38): error TS2339: Property 'retryAfter' does not exist on type 'Reply'.
  Property 'retryAfter' does not exist on type '{ status: 200; body: string; }'.`,
      code: `type Reply =
  | { status: 200; body: string }
  | { status: 404 }
  | { status: 500 | 503; retryAfter: number };

function next(reply: Reply): string {
  switch (reply.status) {
    case 200:
      return \`show \${reply.body.length} characters\`;
    case 404:
      return "show the empty page";
    case 500:
    case 503:
      return \`retry in \${reply.retryAfter}s\`;
  }
}

console.log(next({ status: 200, body: "tide table" }));
console.log(next({ status: 503, retryAfter: 20 }));`,
      compilerResult: `No errors.`,
      output: `show 10 characters
retry in 20s`,
      note: `With a boolean tag there is room for exactly two variants. If a third is likely, use words from the beginning.`
    },
    {
      heading: `1.2 Creating values without losing the literal`,
      level: `intermediate`,
      paragraphs: [
        `An object literal that you pass directly, or that has an annotation, is checked against the union, and the tag keeps its literal type. If you store the object in an unannotated variable first, kind is inferred as string and the value no longer fits.`,
        `Small creator functions with a declared return type avoid the topic altogether. They also give you a single place for defaults.`
      ],
      analogy: `A parcel with the word "fragile" printed on it goes to the right shelf. A parcel saying "contains some text here" does not, although whoever wrote it meant fragile.`,
      wrongCode: `type Tool = { kind: "pump"; bar: number } | { kind: "wrench"; mm: number };

const borrowed = { kind: "pump", bar: 8 };
const tool: Tool = borrowed;`,
      compilerError: `index.ts(4,7): error TS2322: Type '{ kind: string; bar: number; }' is not assignable to type 'Tool'.
  Type '{ kind: string; bar: number; }' is not assignable to type '{ kind: "pump"; bar: number; }'.
    Types of property 'kind' are incompatible.
      Type 'string' is not assignable to type '"pump"'.`,
      code: `type Tool = { kind: "pump"; bar: number } | { kind: "wrench"; mm: number };

const pump = (bar = 6): Tool => ({ kind: "pump", bar });
const wrench = (mm: number): Tool => ({ kind: "wrench", mm });
const borrowed = { kind: "pump" as const, bar: 8 };

const bench: Tool[] = [pump(), wrench(15), borrowed];
console.log(bench.map((tool) => (tool.kind === "pump" ? \`\${tool.bar} bar\` : \`\${tool.mm} mm\`)).join(", "));`,
      compilerResult: `No errors.`,
      output: `6 bar, 15 mm, 8 bar`,
      note: `The error message for the wrong version speaks about 'string' and the literal. As soon as you see that pair, think of a missing annotation or as const.`
    }
  ]
};

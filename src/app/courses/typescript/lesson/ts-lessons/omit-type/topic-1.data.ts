import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Leaving a property out`,
  level: `beginner`,
  paragraphs: [
    `Omit takes two arguments. The first is the object type you start from. The second is the key to remove, written as a string literal type. The result is a new object type with everything else, and the original stays as it was.`,
    `The most common use is the input of a create function. Fields that the system generates, such as an id or a creation date, are not the caller's business. If you made them optional instead, a caller could send an id and you would have to decide what that means. Leaving them out of the type settles the question.`,
    `Notice what the pattern does for you over time. Add a required property to the base type, and every place that creates one gets an error until it supplies the new value. A separately written input type would have stayed silent.`
  ],
  analogy: `Checking in at a gallery, you fill in the form for a new painting: title, artist, year. The box for the inventory number has a grey background and the note "staff only".`,
  wrongCode: `interface Painting {
  id: string;
  title: string;
  year: number;
}

function addPainting(input: Omit<Painting, "id">): void {
  console.log(input.title);
}

addPainting({ id: "P-9", title: "Low Tide", year: 1931 });`,
  compilerError: `index.ts(11,15): error TS2345: Argument of type '{ id: string; title: string; year: number; }' is not assignable to parameter of type 'Omit<Painting, "id">'.
  Object literal may only specify known properties, and 'id' does not exist in type 'Omit<Painting, "id">'.`,
  code: `interface Painting {
  id: string;
  title: string;
  year: number;
}

const gallery: Painting[] = [];

function addPainting(input: Omit<Painting, "id">): Painting {
  const painting = { id: \`P-\${gallery.length + 1}\`, ...input };
  gallery.push(painting);
  return painting;
}

console.log(addPainting({ title: "Low Tide", year: 1931 }));
console.log(addPainting({ title: "Two Chairs", year: 1954 }).id);`,
  compilerResult: `No errors. input has title and year, and the object that is pushed satisfies the full Painting type.`,
  output: `{ id: 'P-1', title: 'Low Tide', year: 1931 }
P-2`,
  note: `In addPainting the spread comes after the id. If a caller sneaks in an object with its own id, that one wins. Write the id last when it must never be overwritten.`,
  mistakes: [
    `Making generated fields optional in the main type so that creation compiles. Every later read then has to deal with a missing id.`,
    `Forgetting the quotes. Omit<Painting, id> looks for a type named id.`
  ],
  edgeCases: [
    `Omitting every key leaves {}, which accepts nearly any value. If you end up there, the base type was the wrong starting point.`
  ],
  subsections: [
    {
      heading: `1.1 Dropping more than one property`,
      level: `beginner`,
      paragraphs: [
        `The second argument is a union, so you list keys with a vertical bar. Not a comma, not an array. If the same list shows up more than once, give it a name.`,
        `A named list documents why those properties belong together. GeneratedFields says more than three strings in a row.`
      ],
      analogy: `"Everything on the menu except the fish and the nuts." One sentence, two exceptions, no need to order twice.`,
      wrongCode: `interface Shift {
  id: number;
  nurse: string;
  ward: string;
  createdAt: string;
}

type ShiftInput = Omit<Shift, "id", "createdAt">;`,
      compilerError: `index.ts(8,19): error TS2314: Generic type 'Omit' requires 2 type argument(s).`,
      code: `interface Shift {
  id: number;
  nurse: string;
  ward: string;
  createdAt: string;
}

type GeneratedFields = "id" | "createdAt";
type ShiftInput = Omit<Shift, GeneratedFields>;

function plan(input: ShiftInput, id: number): Shift {
  return { ...input, id, createdAt: "2024-05-02" };
}

console.log(plan({ nurse: "Imani", ward: "C3" }, 51));`,
      compilerResult: `No errors.`,
      output: `{ nurse: 'Imani', ward: 'C3', id: 51, createdAt: '2024-05-02' }`,
      note: `Nesting works too, Omit<Omit<Shift, "id">, "createdAt">, but it makes tooltips and errors harder to read. One union does the same job.`
    },
    {
      heading: `1.2 Optional and readonly stay as they were`,
      level: `beginner`,
      paragraphs: [
        `Omit does not touch the properties that remain. An optional property is still optional in the result, a readonly one is still readonly. You get the same members with the same modifiers, only fewer.`,
        `It cannot reach into nested objects either. The key has to be a property of the type you pass in.`
      ],
      analogy: `Tearing one page out of a notebook does not change the handwriting on the others.`,
      wrongCode: `interface Prescription {
  readonly code: string;
  drug: string;
  note?: string;
  internalRef: string;
}

const slip: Omit<Prescription, "internalRef"> = { code: "RX1", drug: "Ibuprofen" };
slip.code = "RX2";`,
      compilerError: `index.ts(9,6): error TS2540: Cannot assign to 'code' because it is a read-only property.`,
      code: `interface Prescription {
  readonly code: string;
  drug: string;
  note?: string;
  internalRef: string;
}

type PatientSlip = Omit<Prescription, "internalRef">;

function print(slip: PatientSlip): string {
  return \`\${slip.code} \${slip.drug}\${slip.note ? \` (\${slip.note})\` : ""}\`;
}

console.log(print({ code: "RX1", drug: "Ibuprofen" }));
console.log(print({ code: "RX2", drug: "Zinc", note: "with food" }));`,
      compilerResult: `No errors.`,
      output: `RX1 Ibuprofen
RX2 Zinc (with food)`,
      note: `Need the rest to be optional or readonly as well? Wrap the result: Partial<Omit<Prescription, "code">> is the usual type for an edit form.`
    }
  ]
};

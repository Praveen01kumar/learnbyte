import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Walking through an enum that contains both directions`,
  level: `intermediate`,
  paragraphs: [
    `Object.keys, Object.values, Object.entries and for...in all see the reverse entries. JavaScript lists keys that look like whole non-negative numbers first and in ascending order, then the other keys in the order they were added. So a numeric enum typically starts with its numbers as keys.`,
    `There are two dependable filters. For values, keep what has the type number. For names, keep the keys whose value is a number. Both rely on the fact that a name is always text and a member value here is always a number.`,
    `A filter by position, such as taking the second half of the list, is popular in old answers on the web. It breaks as soon as there are duplicates or negative values, because the two halves are no longer equal in size.`
  ],
  analogy: `A phrase book printed in both directions has the word "bread" in one half and "pan" in the other. To count the words you must decide which half you are counting.`,
  wrongCode: `enum Tide {
  Low,
  Rising,
  High,
}

for (const tide of Object.values(Tide)) {
  const next: Tide = tide;
  console.log(next);
}`,
  compilerError: `index.ts(8,9): error TS2322: Type 'string | Tide' is not assignable to type 'Tide'.
  Type 'string' is not assignable to type 'Tide'.`,
  code: `enum Tide {
  Low,
  Rising,
  High,
}

const values = Object.values(Tide).filter((entry): entry is Tide => typeof entry === "number");
const names = Object.keys(Tide).filter((key) => Number.isNaN(Number(key)));

console.log(Object.keys(Tide));
console.log(values);
console.log(names);`,
  compilerResult: `No errors.`,
  output: `[ '0', '1', '2', 'Low', 'Rising', 'High' ]
[ 0, 1, 2 ]
[ 'Low', 'Rising', 'High' ]`,
  note: `The filter for names would also drop a member called Infinity, since Number turns that text into a number. TypeScript does allow the name. Should you ever meet it, filter Object.entries by the type of the value instead.`,
  mistakes: [
    `Filling a dropdown with Object.values of a numeric enum and wondering about the doubled options.`,
    `Dividing Object.keys(...).length by two to count members.`
  ],
  edgeCases: [
    `Negative and fractional numbers are not index-like keys. Their entries appear among the names, in the order of creation.`
  ],
  subsections: [
    {
      heading: `4.1 A typed list of names`,
      level: `intermediate`,
      paragraphs: [
        `Object.keys always returns string[], even though you know more. If you need the names as a type, for a configuration file or a command line option, keyof typeof gives you the union of the declared names. The reverse entries are not included in this type.`,
        `A helper with one assertion ties both together. After that, reading a member by its name is fully typed, and the result has the enum type.`
      ],
      analogy: `A seating plan contains names and seat numbers. Whoever writes the place cards needs the names only, and all of them spelled as in the plan.`,
      wrongCode: `enum Knot {
  Bowline,
  Reef,
}

const wanted: string = "Reef";
console.log(Knot[wanted]);`,
      compilerError: `index.ts(7,18): error TS7015: Element implicitly has an 'any' type because index expression is not of type 'number'.`,
      code: `enum Knot {
  Bowline,
  Reef,
}

type KnotName = keyof typeof Knot;
const knotNames = Object.keys(Knot).filter((key) => Number.isNaN(Number(key))) as KnotName[];

for (const name of knotNames) {
  const knot: Knot = Knot[name];
  console.log(name, knot);
}`,
      compilerResult: `No errors.`,
      output: `Bowline 0
Reef 1`,
      note: `The error for the wrong version is TS7015. It says the index is not a number, because a number is the only general key this object accepts.`
    },
    {
      heading: `4.2 What JSON and copies do with it`,
      level: `intermediate`,
      paragraphs: [
        `Spreading an enum object or passing it to JSON.stringify takes the reverse entries along. This is a common surprise when an enum is sent to a front end as "the list of options".`,
        `Build the exact structure that the receiver needs. An array of objects with id and name is easy to read, keeps its order, and does not depend on how TypeScript generates enums.`
      ],
      analogy: `If somebody asks for your address, you do not send a photo of your entire address book in which their own name also appears.`,
      wrongCode: `enum Cut {
  Rare = 1,
  Medium = 2,
}

const options: { id: number; name: string }[] = Object.entries(Cut);`,
      compilerError: `index.ts(6,7): error TS2322: Type '[string, string | Cut][]' is not assignable to type '{ id: number; name: string; }[]'.
  Type '[string, string | Cut]' is not assignable to type '{ id: number; name: string; }'.`,
      code: `enum Cut {
  Rare = 1,
  Medium = 2,
}

const options = Object.values(Cut)
  .filter((entry): entry is Cut => typeof entry === "number")
  .map((id) => ({ id, name: Cut[id] }));

console.log(JSON.stringify(Cut));
console.log(JSON.stringify(options));`,
      compilerResult: `No errors.`,
      output: `{"1":"Rare","2":"Medium","Rare":1,"Medium":2}
[{"id":1,"name":"Rare"},{"id":2,"name":"Medium"}]`,
      note: `Here the reverse lookup is safe since every id comes from the enum itself.`
    }
  ]
};

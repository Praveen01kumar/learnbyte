import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Many elements, one element type`,
  level: `beginner`,
  paragraphs: [
    `An array type has exactly one element type. If you write an array literal, every element contributes its own type as a candidate. If all are equal, the matter is settled. If they differ, TypeScript forms a union of them: a list with numbers and text becomes (string | number)[].`,
    `Literal types are widened in this process, provided that the array is changeable and there is no context asking for something more precise. ["red", "green"] is string[] and not a list of two specific words.`,
    `A union is an honest result, but it makes demands on you. Before you can call a string method on an element, you have to rule out the number. If you did not intend the mixture, the first error will usually show up at the point of use and not in the array.`
  ],
  analogy: `A shelf in the cellar holds jars of jam and a hammer. If someone asks what is on it, "jam" is wrong. "Jam or tools" is right, and whoever reaches into the dark should be prepared for both.`,
  wrongCode: `const trackLengths = [212, 187, "240", 305];

const total = trackLengths.reduce((sum, seconds) => sum + seconds, 0);`,
  compilerError: `index.ts(3,53): error TS2365: Operator '+' cannot be applied to types 'string | number' and 'string | number'.`,
  code: `const trackLengths = [212, 187, 240, 305];
const mixed = [212, "intro", 187];

const total = trackLengths.reduce((sum, seconds) => sum + seconds, 0);
const onlyNumbers = mixed.filter((entry): entry is number => typeof entry === "number");

console.log(total);
console.log(onlyNumbers);`,
  compilerResult: `No errors. trackLengths is number[], mixed is (string | number)[].`,
  output: `944
[ 212, 187 ]`,
  note: `The quotes around 240 are the mistake, and the message talks about reduce. An annotation on the array would have pointed to the element.`,
  mistakes: [
    `Reading (string | number)[] as "either a list of text or a list of numbers". That would be string[] | number[]. Here every single element may be either.`,
    `Silencing the resulting error with a cast instead of looking at the odd element.`
  ],
  edgeCases: [
    `The order of the types in a printed union does not follow the order in the array and has no meaning.`
  ],
  subsections: [
    {
      heading: `1.1 null and undefined among the elements`,
      level: `beginner`,
      paragraphs: [
        `With strictNullChecks, null and undefined are candidates like all others. One missing measurement in a list gives (number | null)[], and arithmetic on the elements needs a check.`,
        `That is a good thing. In JavaScript null + 5 is 5 and undefined + 5 is NaN, and both have spoiled many a statistic without anybody noticing.`
      ],
      analogy: `In a carton of ten eggs one compartment is empty. You can no longer say "take any one and crack it", you have to look first.`,
      wrongCode: `const rainfall = [4.2, null, 0.8];

const doubled = rainfall.map((mm) => mm * 2);`,
      compilerError: `index.ts(3,38): error TS18047: 'mm' is possibly 'null'.`,
      code: `const rainfall = [4.2, null, 0.8];

const doubled = rainfall.map((mm) => (mm === null ? 0 : mm * 2));
const missing = rainfall.filter((mm) => mm === null).length;

console.log(doubled);
console.log(\`\${missing} day without data\`);`,
      compilerResult: `No errors.`,
      output: `[ 8.4, 0, 1.6 ]
1 day without data`,
      note: `Decide consciously whether a gap counts as zero or is skipped. An average looks quite different in the two cases.`
    },
    {
      heading: `1.2 Lists of object literals`,
      level: `intermediate`,
      paragraphs: [
        `Object literals in an array are compared by shape. If one of them has an additional property, there are two candidates. TypeScript does something friendly here when the array goes into a variable: it adds the missing property to the others as optional with the type undefined.`,
        `You can therefore read the property on every element without an error, and you get a type that includes undefined. This only happens with fresh literals. Values that have a named type are left as they are.`
      ],
      analogy: `On a class list one child has an entry in the column "allergies". For all the others the column is not missing, it is empty.`,
      wrongCode: `interface Plain {
  dish: string;
}
interface Spiced {
  dish: string;
  heat: number;
}

const soup: Plain = { dish: "Leek soup" };
const curry: Spiced = { dish: "Red curry", heat: 3 };
const menu = [soup, curry];
console.log(menu.map((entry) => entry.heat));`,
      compilerError: `index.ts(12,39): error TS2339: Property 'heat' does not exist on type 'Plain'.`,
      code: `const menu = [
  { dish: "Leek soup" },
  { dish: "Red curry", heat: 3 },
];

for (const entry of menu) {
  console.log(entry.dish, entry.heat ?? "mild");
}`,
      compilerResult: `No errors.`,
      output: `Leek soup mild
Red curry 3`,
      note: `For a real menu, declare one interface with heat?: number. The automatic version is good for quick scripts and test data.`
    }
  ]
};

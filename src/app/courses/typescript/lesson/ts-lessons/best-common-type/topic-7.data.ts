import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `7. Steering the result deliberately`,
  level: `advanced`,
  paragraphs: [
    `You have four tools, and each has its place. An annotation when you know the type that others should see. A type argument for calls and for empty collections. satisfies when a check is wanted and the detail should stay. And as const when the exact values matter.`,
    `What does not belong on this list is an assertion to a wider or different type. It takes away exactly the check that would have found the odd element.`,
    `Large literals deserve a separate thought. For an array with thousands of objects, the compiler compares the candidate types with one another to remove duplicates. If the objects differ, this can take noticeable time, and in extreme cases ends in the message that the union is too complex to represent. An annotation spares it the comparison, since each element is then checked against one known type.`
  ],
  analogy: `For a dinner with four guests you ask everyone what they would like. For a wedding with three hundred guests you print a menu and check who cannot eat it.`,
  wrongCode: `interface Station {
  code: string;
  lat: number;
  lift?: boolean;
}

const stations: Station[] = [
  { code: "AMS", lat: 52.37 },
  { code: "UTR", lat: "52.08", lift: true },
];`,
  compilerError: `index.ts(9,18): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `interface Station {
  code: string;
  lat: number;
  lift?: boolean;
}

const stations: Station[] = [
  { code: "AMS", lat: 52.37 },
  { code: "UTR", lat: 52.08, lift: true },
  { code: "EHV", lat: 51.44 },
];

const southernmost = stations.reduce((a, b) => (b.lat < a.lat ? b : a));
console.log(southernmost.code, southernmost.lift ?? "lift unknown");`,
  compilerResult: `No errors.`,
  output: `EHV lift unknown`,
  note: `The error is at the element with the wrong value, line and column included. That is the practical advantage of the annotation.`,
  mistakes: [
    `Relying on inference for generated data files with thousands of entries.`,
    `Choosing as const by reflex. For a list that is to be modified it is the wrong tool.`
  ],
  edgeCases: [
    `JSON files imported with resolveJsonModule go through the same inference. Big ones make the editor slow, so give them a declaration or read them at run time.`
  ],
  subsections: [
    {
      heading: `7.1 Mixed lists as a design signal`,
      level: `intermediate`,
      paragraphs: [
        `If you keep having to test the elements of a list with typeof, the model may be wrong. Sometimes two lists are more fitting. In other cases it should be a list of objects with a tag, so that each entry says what it is.`,
        `The compiler's union is an early indication. It shows you in the first line which variants you have put together, before any function has had to cope with them.`
      ],
      analogy: `If the drawer for cutlery also contains batteries, you can look carefully every time you reach in. Or you get a second drawer.`,
      wrongCode: `const basket = ["apples", 3, "pears", 5];

const total = basket.filter((_, index) => index % 2 === 1).reduce((sum, n) => sum + n, 0);`,
      compilerError: `index.ts(3,79): error TS2365: Operator '+' cannot be applied to types 'string | number' and 'string | number'.`,
      code: `const basket = [
  { fruit: "apples", count: 3 },
  { fruit: "pears", count: 5 },
];

const total = basket.reduce((sum, { count }) => sum + count, 0);
console.log(total, basket.map(({ fruit }) => fruit).join(" and "));`,
      compilerResult: `No errors.`,
      output: `8 apples and pears`,
      note: `Data whose meaning depends on the position is a leftover from times without objects. A tuple is the only good exception, and there each position has its type.`
    },
    {
      heading: `7.2 Making the inferred type visible`,
      level: `advanced`,
      paragraphs: [
        `To be certain which type was chosen, let the compiler tell you. Hovering is quick. For a permanent guarantee, write a small check at the type level that fails if the type changes.`,
        `The helper Equal compares two types with each other. Expect accepts only true. If somebody adds an element that changes the element type, this line turns red, even if no other code is affected.`
      ],
      analogy: `A pencil mark at the water line of a glass. As long as the water is at the mark, nobody pays attention. When it is above, somebody has added something.`,
      wrongCode: `type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

const limits = [10, 20, "none"];
type LimitsAreNumbers = Expect<Equal<typeof limits, number[]>>;`,
      compilerError: `index.ts(5,32): error TS2344: Type 'false' does not satisfy the constraint 'true'.`,
      code: `type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

const limits = [10, 20, 40];
type LimitsAreNumbers = Expect<Equal<typeof limits, number[]>>;

const checked: LimitsAreNumbers = true;
console.log(checked, limits.length);`,
      compilerResult: `No errors.`,
      output: `true 3`,
      note: `Such checks are useful in libraries and for central tables. In normal application code an annotation is easier to understand.`
    }
  ]
};

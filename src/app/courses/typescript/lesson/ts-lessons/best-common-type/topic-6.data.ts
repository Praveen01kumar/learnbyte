import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. When there is no agreement`,
  level: `advanced`,
  paragraphs: [
    `In generic functions the rules are stricter. If one type parameter gets several candidates from the arguments, TypeScript looks for one candidate that covers all the others. If there is none, it does not build a union, it reports an error. pair(1, "a") for pair<T>(a: T, b: T) fails.`,
    `That is on purpose. Somebody who writes the same T twice usually wants to say that the two belong together. A silent union would accept every combination, and the parameter would say nothing.`,
    `If a mixture is intended, you say so. Pass the type argument explicitly, or use two type parameters. An array literal as an argument is another matter: inside the literal a union is formed as usual, before T is determined.`
  ],
  analogy: `Two people share a taxi. If one place lies on the way to the other, it is no problem. If they lie in opposite directions, the driver will not invent a place in between, he will ask.`,
  wrongCode: `function swapIn<T>(list: T[], oldItem: T, newItem: T): T[] {
  return list.map((item) => (item === oldItem ? newItem : item));
}

swapIn([4, 8, 15], 8, "eight");`,
  compilerError: `index.ts(5,23): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
  code: `function swapIn<T>(list: T[], oldItem: T, newItem: T): T[] {
  return list.map((item) => (item === oldItem ? newItem : item));
}

console.log(swapIn([4, 8, 15], 8, 9));
console.log(swapIn<number | string>([4, 8, 15], 8, "eight"));`,
  compilerResult: `No errors.`,
  output: `[ 4, 9, 15 ]
[ 4, 'eight', 15 ]`,
  note: `Read the error as a question: did you really want to mix these? If yes, the explicit type argument is your answer.`,
  mistakes: [
    `Declaring two type parameters just to get rid of the error, although the two values should have the same type.`,
    `Expecting the same tolerance from a generic function as from an array literal.`
  ],
  edgeCases: [
    `Object literals with different properties are an exception. They are completed with optional undefined properties here too, so such calls often compile.`
  ],
  subsections: [
    {
      heading: `6.1 A list of functions`,
      level: `advanced`,
      paragraphs: [
        `Functions as elements lead to unions of functions, and such a union is hard to call. To be safe for every member, the argument has to satisfy all parameter types at the same time. For string and number that is impossible, and the parameter becomes never.`,
        `Usually the list should have a common signature. Declare it and give every function the chance to meet it, or keep the functions in an object, where each one keeps its own type.`
      ],
      analogy: `Behind one of two doors a person speaks only Finnish, behind the other only Greek. If you do not know which door will open, you need one sentence that is correct in both languages.`,
      wrongCode: `const checks = [
  (value: number) => value > 0,
  (value: string) => value.length > 0,
];

console.log(checks.map((check) => check(5)));`,
      compilerError: `index.ts(6,41): error TS2345: Argument of type 'number' is not assignable to parameter of type 'never'.`,
      code: `type Check = (value: number | string) => boolean;

const checks: Check[] = [
  (value) => value !== "",
  (value) => typeof value === "string" || value > 0,
];

console.log(checks.map((check) => check(5)));
console.log(checks.map((check) => check("")));`,
      compilerResult: `No errors.`,
      output: `[ true, true ]
[ false, true ]`,
      note: `The annotation helps twice: it gives the parameters their types and the list its common type.`
    },
    {
      heading: `6.2 Checking the list without flattening it`,
      level: `advanced`,
      paragraphs: [
        `An annotation on an array replaces the inferred element type. If you only want to know that every element meets a requirement, use satisfies. Each element is checked, surplus properties are reported, and the inferred type stays available.`,
        `After an annotation as Product[], every sku in the example would be nothing more than a string. With satisfies plus as const you keep the exact names, and can derive a union from them.`
      ],
      analogy: `The teacher checks whether everyone has brought a pen. She does not replace the pens with identical ones from the cupboard.`,
      wrongCode: `interface Product {
  sku: string;
  cents: number;
}

const catalogue = [
  { sku: "bulb-20", cents: 450 },
  { sku: "trowel", cent: 1299 },
] satisfies Product[];`,
      compilerError: `index.ts(8,20): error TS2322: Type '{ sku: string; cent: number; }' is not assignable to type 'Product'.
  Object literal may only specify known properties, but 'cent' does not exist in type 'Product'. Did you mean to write 'cents'?`,
      code: `interface Product {
  sku: string;
  cents: number;
}

const catalogue = [
  { sku: "bulb-20", cents: 450 },
  { sku: "trowel", cents: 1299 },
] as const satisfies readonly Product[];

type Sku = (typeof catalogue)[number]["sku"];

function priceOf(sku: Sku): number {
  return catalogue.find((product) => product.sku === sku)?.cents ?? 0;
}

console.log(priceOf("trowel"));`,
      compilerResult: `No errors.`,
      output: `1299`,
      note: `Write readonly Product[] after as const. A readonly list does not fit into a changeable array type.`
    }
  ]
};

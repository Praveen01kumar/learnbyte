import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Mapping arrays and tuples`,
  level: `advanced`,
  paragraphs: [
    `Apply a homomorphic mapped type to an array and you do not get an object with keys like length and push. The compiler recognises the case and maps the element type: an array stays an array, a tuple stays a tuple with the same length, and only the elements change.`,
    `This works when the mapped type is generic and receives the array as its type argument. K then stands for "0", "1" and so on, and T[K] is the type at that position. Written directly over keyof SomeArray without a type parameter, the special treatment does not apply and you do get the methods.`,
    `It is the basis of the types for Promise.all: a tuple of promises in, a promise of a tuple with the unwrapped values out.`
  ],
  analogy: `Wrap every chocolate in a box of twelve in gold foil. You end up with twelve foil-wrapped chocolates in the same slots, not with a foil-wrapped box.`,
  wrongCode: `type Measured<T> = { [K in keyof T]: { value: T[K]; checkedBy: string } };

type Dimensions = [width: number, height: number];

const door: Measured<Dimensions> = [{ value: 90, checkedBy: "Lars" }];`,
  compilerError: `index.ts(5,7): error TS2322: Type '[{ value: number; checkedBy: string; }]' is not assignable to type '[width: { value: number; checkedBy: string; }, height: { value: number; checkedBy: string; }]'.
  Source has 1 element(s) but target requires 2.`,
  code: `type Measured<T> = { [K in keyof T]: { value: T[K]; checkedBy: string } };

type Dimensions = [width: number, height: number];

const door: Measured<Dimensions> = [
  { value: 90, checkedBy: "Lars" },
  { value: 210, checkedBy: "Mina" },
];

const [width, height] = door;
console.log(\`\${width.value} x \${height.value}, by \${width.checkedBy} and \${height.checkedBy}\`);`,
  compilerResult: `No errors.`,
  output: `90 x 210, by Lars and Mina`,
  note: `One helper for objects, arrays and tuples is a pleasant side effect of keeping the mapped type homomorphic.`,
  mistakes: [
    `Writing a separate conditional type for arrays although the mapped type handles them already.`,
    `Adding an as clause to a helper that also has to work for tuples. The result turns into an object with the array methods as properties.`
  ],
  edgeCases: [
    `readonly in a mapped type turns an array into a readonly array, and -readonly turns a readonly tuple into a writable one.`
  ],
  subsections: [
    {
      heading: `4.1 A tuple of functions in, a tuple of results out`,
      level: `advanced`,
      paragraphs: [
        `In a function signature the pattern becomes really useful. The type parameter stands for the tuple of results, and the parameter is described as a mapped version of it: for each position, a function returning the result at that position. TypeScript works backwards from the functions you pass and infers the results.`,
        `Spreading the mapped type inside brackets, [...{ }], tells the compiler to infer a tuple and not a general array.`
      ],
      analogy: `You give three friends an errand each. When they return, you know the first one brings bread and the third one brings the keys, since you remember who got which errand.`,
      wrongCode: `function runAll<Results extends unknown[]>(
  tasks: [...{ [K in keyof Results]: () => Results[K] }],
): Results {
  return tasks.map((task) => task()) as Results;
}

const [bread, seats] = runAll([() => "rye", () => 4]);
console.log(bread.toFixed(1), seats);`,
      compilerError: `index.ts(8,19): error TS2551: Property 'toFixed' does not exist on type 'string'. Did you mean 'fixed'?`,
      code: `function runAll<Results extends unknown[]>(
  tasks: [...{ [K in keyof Results]: () => Results[K] }],
): Results {
  return tasks.map((task) => task()) as Results;
}

const [bread, seats, found] = runAll([() => "rye", () => 4, () => true]);
console.log(bread.toUpperCase(), seats * 2, found ? "keys found" : "no keys");`,
      compilerResult: `No errors.`,
      output: `RYE 8 keys found`,
      note: `unknown[] appears only as a constraint here. It means "some list, whatever is in it", and the caller still gets exact types.`
    },
    {
      heading: `4.2 Primitives pass straight through`,
      level: `intermediate`,
      paragraphs: [
        `What does a mapped type do with a string or a number? Nothing. A homomorphic mapped type applied to a primitive returns the primitive itself, even if the right-hand side says something else entirely.`,
        `At first this feels odd. It is what lets you write recursive mapped types without checking for primitives, and it explains a few puzzling errors when a helper meant for objects receives a plain value.`
      ],
      analogy: `The car wash cleans whatever is on the belt. Send through an empty belt and what comes out is an empty belt, not a clean car.`,
      wrongCode: `type AsText<T> = { [K in keyof T]: string };

const total: AsText<number> = "19.50";`,
      compilerError: `index.ts(3,7): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `type AsText<T> = { [K in keyof T]: string };

const total: AsText<number> = 19.5;
const line: AsText<{ item: string; cents: number }> = { item: "tea", cents: "1950" };
const list: AsText<number[]> = ["1", "2"];

console.log(total, line.cents, list);`,
      compilerResult: `No errors.`,
      output: `19.5 1950 [ '1', '2' ]`,
      note: `To prevent the mistake, constrain the helper: AsText<T extends object>. Then the number is refused at the type argument, which is a much clearer message.`
    }
  ]
};

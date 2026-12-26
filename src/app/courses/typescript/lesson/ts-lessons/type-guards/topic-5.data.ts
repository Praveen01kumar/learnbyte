import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Writing your own guard functions`,
  level: `intermediate`,
  paragraphs: [
    `Move a check into a helper that returns boolean and the narrowing vanishes. The compiler looks at the call, sees a function that gives back true or false, and does not open the body to find out why. You have to state the connection in the signature.`,
    `There are two ways to state it. A predicate, written value is SomeType in place of the return type, narrows when the function returns true. An assertion function, written asserts value is SomeType, narrows everything after the call, because returning normally means the check passed.`
  ],
  analogy: `A colleague tells you "I checked the crate". That alone does not tell you what they checked for. "I checked the crate, it is glass" lets you act on it.`,
  wrongCode: `function isBarcode(input: string | number): boolean {
  return typeof input === "string" && input.length === 8;
}

function scan(input: string | number): string {
  return isBarcode(input) ? input.toUpperCase() : "rejected";
}`,
  compilerError: `index.ts(6,35): error TS2339: Property 'toUpperCase' does not exist on type 'string | number'.
  Property 'toUpperCase' does not exist on type 'number'.`,
  code: `function isBarcode(input: string | number): input is string {
  return typeof input === "string" && input.length === 8;
}

function scan(input: string | number): string {
  return isBarcode(input) ? input.toUpperCase() : \`rejected \${input}\`;
}

console.log(scan("ab12cd34"));
console.log(scan("short"));
console.log(scan(99));`,
  compilerResult: `No errors.`,
  output: `AB12CD34
rejected short
rejected 99`,
  note: `Look at what the false branch means here. The checker removes string from the union there, although "short" is a string. A predicate should be true for every value of the type it names, or you should avoid relying on the else.`,
  mistakes: [
    `Returning boolean and wondering why the caller still sees the union. The predicate in the return type is what carries the information.`,
    `Writing a predicate whose body tests something else than it claims. The compiler does not compare the two.`
  ],
  edgeCases: [
    `TypeScript 5.5 can infer simple predicates from the function body. That is course only, not usable in this site's code, which compiles with 5.0.`
  ],
  subsections: [
    {
      heading: `5.1 Predicates in array methods`,
      level: `intermediate`,
      paragraphs: [
        `Filtering out missing values is where most people meet their first predicate. The callback of filter returns a boolean, so in TypeScript 5.0 the result keeps the original element type even though the undefined entries are gone.`,
        `The library has a second signature of filter that accepts a predicate. Give the arrow function a predicate return type and the array comes out clean.`
      ],
      analogy: `You ask a helper to take the rotten apples out of a basket. When the basket comes back unlabelled, the shop still treats it as mixed. When the helper writes "good apples only" on it, it goes straight to the shelf.`,
      wrongCode: `const readings: (number | undefined)[] = [4, undefined, 9];
const valid: number[] = readings.filter((reading) => reading !== undefined);`,
      compilerError: `index.ts(2,7): error TS2322: Type '(number | undefined)[]' is not assignable to type 'number[]'.
  Type 'number | undefined' is not assignable to type 'number'.
    Type 'undefined' is not assignable to type 'number'.`,
      code: `const readings: (number | undefined)[] = [4, undefined, 0, 9];
const valid = readings.filter((reading): reading is number => reading !== undefined);
const total = valid.reduce((sum, reading) => sum + reading, 0);

console.log(valid);
console.log(\`average \${(total / valid.length).toFixed(2)}\`);`,
      compilerResult: `No errors.`,
      output: `[ 4, 0, 9 ]
average 4.33`,
      note: `Do not write filter(Boolean) here. It would throw away the zero as well, and the type would not improve.`
    },
    {
      heading: `5.2 Assertion functions that throw`,
      level: `advanced`,
      paragraphs: [
        `Sometimes a missing value is a bug and not a case to handle. Then an if with an else is clutter: you want to stop with a clear message and continue as if the value were always there. An assertion function does that. After the call, the rest of the block sees the narrowed type.`,
        `One rule surprises people. The function being called needs an explicit type annotation at its declaration, so a const arrow function without a written type gives error TS2775. Use a function declaration and you avoid the problem.`
      ],
      analogy: `A pilot reads the checklist aloud before take-off. If an item fails, the plane does not move. If the plane is in the air, nobody asks again whether the doors were closed.`,
      wrongCode: `const mustExist = (value: string | undefined): asserts value is string => {
  if (value === undefined) throw new Error("missing");
};

function connect(host: string | undefined): string {
  mustExist(host);
  return "connected to " + host.trim();
}`,
      compilerError: `index.ts(6,3): error TS2775: Assertions require every name in the call target to be declared with an explicit type annotation.
index.ts(7,28): error TS18048: 'host' is possibly 'undefined'.`,
      code: `function mustExist(value: string | undefined, name: string): asserts value is string {
  if (value === undefined) {
    throw new Error(\`Setting \${name} is missing\`);
  }
}

function connect(host: string | undefined): string {
  mustExist(host, "DB_HOST");
  return "connected to " + host.trim();
}

console.log(connect(" db.local "));
try {
  connect(undefined);
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
      compilerResult: `No errors.`,
      output: `connected to db.local
Setting DB_HOST is missing`,
      note: `Pass the name of the thing you are checking. "Setting DB_HOST is missing" saves the person on call ten minutes compared with "Assertion failed".`
    }
  ]
};

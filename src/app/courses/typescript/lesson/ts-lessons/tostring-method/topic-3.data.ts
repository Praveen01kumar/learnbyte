import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Calls you did not write`,
  level: `intermediate`,
  paragraphs: [
    `Most toString calls on arrays are implicit. A template string, the plus operator next to a string, String(value) and assigning to certain DOM properties all convert the array for you. Arrays inherit a valueOf that returns the array itself, which is no primitive, so the engine moves on to toString.`,
    `TypeScript accepts arrays in template strings and in text concatenation. It rejects plus between two arrays with TS2365, and it rejects comparing an array with a string. Those are the cases in which the result would almost never be meant.`,
    `If an array shows up in a message, ask yourself whether you wanted its default text. Writing join makes the decision visible.`
  ],
  analogy: `Automatic doors open for everyone who comes near, also for the dog. Convenient, as long as you remember that nobody checks who walks through.`,
  wrongCode: `const whitePieces = ["K", "Q"];
const blackPieces = ["k", "q"];
const all = whitePieces + blackPieces;`,
  compilerError: `index.ts(3,13): error TS2365: Operator '+' cannot be applied to types 'string[]' and 'string[]'.`,
  code: `const whitePieces = ["K", "Q"];
const blackPieces = ["k", "q"];

const all = [...whitePieces, ...blackPieces];
console.log(\`template: \${all}\`);
console.log("plus: " + all);
console.log(String(all) === all.toString());`,
  compilerResult: `No errors.`,
  output: `template: K,Q,k,q
plus: K,Q,k,q
true`,
  note: `To combine two arrays use spread or concat. In plain JavaScript the plus would have given K,Qk,q without complaint.`,
  mistakes: [
    `Putting a list of ids into a URL with a template string and sending ids=1,2,3 to a server that expects a repeated parameter.`,
    `Putting an array of objects into the template string of a log line. Pass the array as a separate argument to console.log.`
  ],
  edgeCases: [
    `Rendering an array in an HTML text node calls the same conversion, so a stray comma on a page is often a forgotten join.`
  ],
  subsections: [
    {
      heading: `3.1 Arrays as object keys`,
      level: `intermediate`,
      paragraphs: [
        `Property names are strings or symbols. Use an array as a key in JavaScript and it is converted, so the coordinate [3, 4] becomes the key "3,4". TypeScript stops this with TS2538, as an array is not an index type.`,
        `The idea itself is useful, if you do it on purpose. Write a function that builds the key, give it a clear separator, and use it for both writing and reading. A Map with the array itself as the key does not work, since it compares by identity.`
      ],
      analogy: `A cloakroom needs a number on the ticket. Handing over the coat hanger as proof does not help, because every hanger looks the same and none is yours.`,
      wrongCode: `const visited: Record<string, boolean> = {};
const square = [3, 4];
visited[square] = true;`,
      compilerError: `index.ts(3,9): error TS2538: Type 'number[]' cannot be used as an index type.`,
      code: `type Square = readonly [column: number, row: number];

const keyOf = ([column, row]: Square): string => \`\${column}:\${row}\`;
const visited = new Set<string>();

visited.add(keyOf([3, 4]));
console.log(visited.has(keyOf([3, 4])), visited.has(keyOf([4, 3])));

const byIdentity = new Set<Square>([[3, 4]]);
console.log(byIdentity.has([3, 4]));`,
      compilerResult: `No errors.`,
      output: `true false
false`,
      note: `The parameter type is a tuple with two numbers. A three-part array would be rejected before it could create a strange key.`
    },
    {
      heading: `3.2 Default sorting compares text`,
      level: `intermediate`,
      paragraphs: [
        `Calling sort without a comparison function converts the elements to strings and orders them by character code. For numbers this gives 1, 10, 9. It is the same conversion idea at work, only better hidden.`,
        `The compiler has no objection, because the comparison function is optional in the declaration. Pass one for anything that is not plain text.`
      ],
      analogy: `A clerk who files folders alphabetically puts "10 Downing Street" before "9 Elm Road". By his rules that is right.`,
      wrongCode: `const ratings = [900, 1500, 1200, 95];
console.log(ratings.sort().toString());`,
      compilerError: `No compiler error. At runtime:
1200,1500,900,95`,
      code: `const ratings = [900, 1500, 1200, 95];

const ascending = [...ratings].sort((a, b) => a - b);
console.log(ascending.toString());
console.log(ratings.toString());`,
      compilerResult: `No errors.`,
      output: `95,900,1200,1500
900,1500,1200,95`,
      note: `The copy with spread leaves ratings as it was. sort alone would have reordered the original.`
    }
  ]
};

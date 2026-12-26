import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Under the hood and at the edges`,
  level: `advanced`,
  paragraphs: [
    `The specification describes the method in three steps. Take the receiver as an object, look up its join property, and call it if it is a function. Otherwise fall back to the general version from Object.prototype, which gives [object Array]. Nothing in there demands a real array, so the method can be borrowed for array-like objects.`,
    `As the lookup is dynamic, an object that replaces join changes the result of toString too. You will rarely use that. It does explain why the two always agree.`,
    `Performance is linear in the length of the resulting text. For ordinary lists you need not think about it. A template string that converts an array of a hundred thousand entries on every log call, although the log level is off, is a different matter.`
  ],
  analogy: `The reception does not answer technical questions. It puts you through to the workshop, and what you hear is the workshop's answer.`,
  code: `const seats = ["a1", "b2"];
seats.join = (separator = ",") => \`custom join with "\${separator}"\`;
console.log(seats.toString());

const arrayLike = { length: 2, 0: "x", 1: "y", join: Array.prototype.join };
console.log(Array.prototype.toString.call(arrayLike));
console.log(Array.prototype.toString.call({ length: 2 }));`,
  compilerResult: `No errors. join is an ordinary property for the type system, so assigning a compatible function compiles.`,
  output: `custom join with ","
x,y
[object Object]`,
  note: `Replacing join on an instance is done here to show the mechanism. Do not do it in real code.`,
  mistakes: [
    `Checking for an array with Object.prototype.toString.call(value) === "[object Array]". Array.isArray does the job and narrows the type.`,
    `Building large texts by converting an array again and again in a loop. Collect the parts and join once.`
  ],
  edgeCases: [
    `Very large arrays may exceed the maximum string length of the engine, which is a little over 500 million characters in Node 20. The result is a RangeError.`
  ],
  subsections: [
    {
      heading: `6.1 Cycles and symbols`,
      level: `advanced`,
      paragraphs: [
        `An array can contain itself. toString does not hang in that case: the engine notices that it is already converting this array and inserts an empty text. JSON.stringify throws a TypeError for the same value.`,
        `Symbols are the opposite. They refuse any implicit conversion to text, so an array with a symbol in it makes toString throw. Convert them explicitly with String(symbol) or read their description.`
      ],
      analogy: `Two mirrors facing each other show an endless corridor. The painter who has to draw it stops after the first frame.`,
      wrongCode: `const marker = Symbol("castled");
const flags = ["check", marker];
console.log(flags.toString());`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot convert a Symbol value to a string`,
      code: `type Tree = Array<string | Tree>;

const variation: Tree = ["e4", ["c5"]];
variation.push(variation);
console.log(variation.toString());

const flags = ["check", Symbol("castled")];
console.log(flags.map((flag) => (typeof flag === "symbol" ? flag.description ?? "?" : flag)).join());`,
      compilerResult: `No errors.`,
      output: `e4,c5,
check,castled`,
      note: `The comma at the end of the first line is the whole trace of the cycle. If you see an unexplained empty entry, look for a self reference as well as for null.`
    },
    {
      heading: `6.2 Better ways to log an array`,
      level: `intermediate`,
      paragraphs: [
        `For diagnostics you want to see types and structure. console.log(value) as a separate argument shows quotes, nesting and missing values. JSON.stringify(value, null, 2) gives readable text that can go into a file. console.table prints a list of flat objects as a grid.`,
        `A small helper that shortens long lists keeps logs readable and says how many entries were left out.`
      ],
      analogy: `A packing list says "12 mugs, 3 plates and 40 other items". Nobody wants to read all forty on the outside of the box.`,
      code: `function preview<T>(items: readonly T[], limit = 3): string {
  const shown = items.slice(0, limit).map((item) => JSON.stringify(item) ?? "undefined");
  const hidden = items.length - shown.length;
  return \`[\${shown.join(", ")}\${hidden > 0 ? \`, +\${hidden} more\` : ""}]\`;
}

console.log(preview(["Kasparov", "Polgar", "Carlsen", "Hou", "Tal"]));
console.log(preview([null, "", 0]));
console.log(["a", null, ["b"]]);`,
      compilerResult: `No errors.`,
      output: `["Kasparov", "Polgar", "Carlsen", +2 more]
[null, "", 0]
[ 'a', null, [ 'b' ] ]`,
      note: `The second line shows null, an empty string and zero as three different things. toString would have printed two commas and a 0.`
    }
  ]
};

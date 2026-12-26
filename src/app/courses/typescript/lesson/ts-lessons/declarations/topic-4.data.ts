import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Overload signatures: several ways to call one function`,
  level: `intermediate`,
  paragraphs: [
    `Sometimes the return type depends on how the function is called. Give it an id and you get one record, give it a list of ids and you get a list. A union for both would force every caller to check what came back, although they know perfectly well what they passed in.`,
    `Overloads describe the pairs. You write two or more signatures without a body, then one implementation that handles all of them. The compiler tries the signatures from top to bottom at each call and takes the first that fits. At runtime there is a single function, and you do the sorting inside with typeof or Array.isArray.`,
    `This is an introduction. Order, pitfalls and design are covered in the lesson on writing good overloads.`
  ],
  analogy: `At a key shop you hand over one key and get one copy, or hand over a bunch and get a bunch. Same counter, same person, and nobody asks you afterwards which of the two you are holding.`,
  wrongCode: `function normalise(tag: string | string[]): string | string[] {
  return Array.isArray(tag) ? tag.map((item) => item.toLowerCase()) : tag.toLowerCase();
}

const single = normalise("Outdoor");
console.log(single.length, single.startsWith("out"));`,
  compilerError: `index.ts(6,35): error TS2339: Property 'startsWith' does not exist on type 'string | string[]'.
  Property 'startsWith' does not exist on type 'string[]'.`,
  code: `function normalise(tag: string): string;
function normalise(tags: string[]): string[];
function normalise(input: string | string[]): string | string[] {
  return Array.isArray(input)
    ? input.map((item) => item.toLowerCase())
    : input.toLowerCase();
}

const single = normalise("Outdoor");
const several = normalise(["Garden", "TOOLS"]);
console.log(single.startsWith("out"));
console.log(several.join(", "));`,
  compilerResult: `No errors.`,
  emittedJs: `function normalise(input) {
    return Array.isArray(input)
        ? input.map((item) => item.toLowerCase())
        : input.toLowerCase();
}
const single = normalise("Outdoor");
const several = normalise(["Garden", "TOOLS"]);
console.log(single.startsWith("out"));
console.log(several.join(", "));`,
  output: `true
garden, tools`,
  note: `The emitted JavaScript contains one function. The two signatures above it were only for the compiler.`,
  mistakes: [
    `Giving each overload its own body. Only the last declaration may have one.`,
    `Leaving other code between the signatures and the implementation. They must follow each other directly.`
  ],
  edgeCases: [
    `Every overload adds a signature the compiler may have to test at each call. Two or three are harmless, dozens make errors hard to read.`
  ],
  subsections: [
    {
      heading: `4.1 The implementation signature is hidden`,
      level: `intermediate`,
      paragraphs: [
        `Callers see the overload signatures and nothing else. The signature of the implementation is internal. In the example the implementation can handle a union, but a call with a union matches neither of the two public signatures, so it is refused.`,
        `If such a call should be possible, add a third signature for it. The implementation needs no change.`
      ],
      analogy: `The restaurant kitchen could cook you anything with those ingredients. You can still only order what is on the menu.`,
      wrongCode: `function seatLabel(seat: number): string;
function seatLabel(seat: string): string;
function seatLabel(seat: number | string): string {
  return \`Seat \${seat}\`;
}

function print(seat: number | string): void {
  console.log(seatLabel(seat));
}`,
      compilerError: `index.ts(8,25): error TS2769: No overload matches this call.
  Overload 1 of 2, '(seat: number): string', gave the following error.
    Argument of type 'string | number' is not assignable to parameter of type 'number'.
      Type 'string' is not assignable to type 'number'.
  Overload 2 of 2, '(seat: string): string', gave the following error.
    Argument of type 'string | number' is not assignable to parameter of type 'string'.
      Type 'number' is not assignable to type 'string'.`,
      code: `function seatLabel(seat: number | string): string {
  return typeof seat === "number"
    ? \`Seat \${String(seat).padStart(3, "0")}\`
    : \`Seat \${seat.toUpperCase()}\`;
}

function print(seat: number | string): void {
  console.log(seatLabel(seat));
}

print(7);
print("b12");`,
      compilerResult: `No errors.`,
      output: `Seat 007
Seat B12`,
      note: `Both overloads returned a string, so they had nothing to say that a union does not say better. If the return types are equal, use a union.`
    },
    {
      heading: `4.2 The compiler does not verify the pairing`,
      level: `advanced`,
      paragraphs: [
        `Within the implementation, TypeScript only checks that the signatures are broadly compatible with it. Whether a string really comes back for the string signature is your responsibility. Swap the two branches by accident and it compiles.`,
        `So an overload is partly a check and partly a promise. Keep the implementation short, and test each signature once.`
      ],
      analogy: `The label on a jar says strawberry and the lid closes. Whether it is strawberry you find out with a spoon.`,
      wrongCode: `function readings(kind: "count"): number;
function readings(kind: "list"): number[];
function readings(kind: "count" | "list"): number | number[] {
  const values = [3, 5, 8];
  return kind === "list" ? values.length : values;
}

const list = readings("list");
console.log(list.map((value) => value * 2));`,
      compilerError: `No compiler error. At runtime:
TypeError: list.map is not a function`,
      code: `function readings(kind: "count"): number;
function readings(kind: "list"): number[];
function readings(kind: "count" | "list"): number | number[] {
  const values = [3, 5, 8];
  return kind === "count" ? values.length : values;
}

console.log(readings("count") + 1);
console.log(readings("list").map((value) => value * 2));`,
      compilerResult: `No errors.`,
      output: `4
[ 6, 10, 16 ]`,
      note: `Two functions called countReadings and listReadings would have needed no overload and no promise. Ask that question first.`
    }
  ]
};

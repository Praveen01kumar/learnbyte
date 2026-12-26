import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Renaming a file and reading the first errors`,
  level: `intermediate`,
  paragraphs: [
    `Renaming is a small step if you do it in small portions. One file, or one folder, per pull request. Make the rename a commit of its own without any other change. Git then recognises it, and the history of the file survives. The fixes go into the next commit, where reviewers can see them.`,
    `After the rename, two things change. The file is now checked with all your strict flags. And JSDoc types no longer count: in a .ts file the compiler ignores them, so a parameter with a perfect @param comment gives TS7006. Move the types from the comment into the signature and keep the description. Editors offer a quick fix called "Annotate with type from JSDoc" for that.`,
    `Most first errors belong to a handful of families: parameters without a type, objects that get their properties later, functions called with fewer arguments than they have parameters, and values that may be null. Keep the behaviour as it is while you fix them. If you find a bug, write it down and repair it in a separate change.`
  ],
  analogy: `Translating a contract is one job, renegotiating it is another. If you do both in one evening, nobody can tell later which sentences were changed on purpose.`,
  shell: `git mv src/laces.js src/laces.ts
git commit -m "Rename laces.js to laces.ts"
npx tsc --noEmit`,
  wrongCode: `/**
 * @param {string} shoe
 * @param {number} pairs
 */
export function laceLength(shoe, pairs, spare) {
  const base = shoe === "boot" ? 140 : 90;
  return base * pairs + (spare ? 90 : 0);
}

console.log(laceLength("boot", 2));`,
  compilerError: `index.ts(5,28): error TS7006: Parameter 'shoe' implicitly has an 'any' type.
index.ts(5,34): error TS7006: Parameter 'pairs' implicitly has an 'any' type.
index.ts(5,41): error TS7006: Parameter 'spare' implicitly has an 'any' type.
index.ts(10,13): error TS2554: Expected 3 arguments, but got 2.`,
  code: `/**
 * Total length of lace in centimetres.
 * @param spare adds one short lace
 */
function laceLength(shoe: string, pairs: number, spare = false): number {
  const base = shoe === "boot" ? 140 : 90;
  return base * pairs + (spare ? 90 : 0);
}

console.log(laceLength("boot", 2));
console.log(laceLength("sneaker", 1, true));`,
  compilerResult: `No errors.`,
  output: `280
180`,
  note: `In JavaScript a missing argument is normal. In TypeScript every parameter is required until you say otherwise, so TS2554, "Expected 3 arguments", is among the most common errors after a rename. A default value or a question mark settles it.`,
  mistakes: [
    `Mixing renames, type fixes and refactoring in one commit. The diff then shows a deleted file and a new one, and the review turns into a formality.`,
    `Fixing errors with as until the file is quiet. Each assertion is a place where the old bug may continue to live.`
  ],
  edgeCases: [
    `In a project with "module": "commonjs" the import paths stay as they were, without an extension. When Node runs the output as ES modules, imports need the .js ending, also when the source is a .ts file by now.`
  ],
  subsections: [
    {
      heading: `3.1 Objects that grow after they are created`,
      level: `intermediate`,
      paragraphs: [
        `JavaScript code likes to start with an empty object and add to it. In a .js file the compiler plays along. In a .ts file the type of {} is fixed where it is created, and the first assignment fails with TS2339.`,
        `There are three cures, in order of preference. Build the object in one expression. If the values arrive in several steps, collect them in variables and create the object at the end. And if the keys are not known in advance, it was never an object with fields but a dictionary, so use Record or a Map.`,
        `What you should avoid is {} as Receipt. It compiles, and from then on the type claims that all fields are present while the object is still empty.`
      ],
      analogy: `You can hand over a form when it is filled in. Handing over an empty one with the words "imagine my name here" causes trouble at the next desk.`,
      wrongCode: `const receipt = {};
receipt.ticket = 88;
receipt.total = 42.5;
console.log(receipt);`,
      compilerError: `index.ts(2,9): error TS2339: Property 'ticket' does not exist on type '{}'.
index.ts(3,9): error TS2339: Property 'total' does not exist on type '{}'.`,
      code: `interface Receipt {
  ticket: number;
  total: number;
  note?: string;
}

function createReceipt(ticket: number, prices: number[]): Receipt {
  const total = prices.reduce((sum, price) => sum + price, 0);
  const receipt: Receipt = { ticket, total };
  if (total > 40) {
    receipt.note = "free shoe polish";
  }
  return receipt;
}

const perDay: Record<string, number> = {};
perDay["mon"] = createReceipt(88, [30, 12.5]).total;
console.log(createReceipt(88, [30, 12.5]), perDay);`,
      compilerResult: `No errors.`,
      output: `{ ticket: 88, total: 42.5, note: 'free shoe polish' } { mon: 42.5 }`,
      note: `Optional properties are fine for things that may really be missing. Do not make all of them optional only to be allowed to start with {}.`
    },
    {
      heading: `3.2 From constructor functions to classes`,
      level: `intermediate`,
      paragraphs: [
        `Older code creates objects with a function, new and prototype. The compiler understands this pattern in .js files. After the rename it reports TS7009 at new, since a function is no longer accepted as a constructor, and TS2683 for this inside the function.`,
        `Convert these to classes. The mapping is mechanical: the function body becomes the constructor, prototype functions become methods, properties attached to the function become static members. Two differences deserve a look. A class cannot be called without new, which some old code does. And methods of a class are not enumerable, so a for...in loop over an instance no longer finds them.`
      ],
      analogy: `Rewriting a handwritten recipe card as a printed one: same ingredients, same steps. You only have to check whether someone in the family relied on the coffee stain to find the card.`,
      wrongCode: `function Cobbler(name) {
  this.name = name;
  this.jobs = 0;
}
Cobbler.prototype.take = function () {
  this.jobs++;
};

const nadia = new Cobbler("Nadia");
nadia.take();`,
      compilerError: `index.ts(1,18): error TS7006: Parameter 'name' implicitly has an 'any' type.
index.ts(2,3): error TS2683: 'this' implicitly has type 'any' because it does not have a type annotation.
index.ts(3,3): error TS2683: 'this' implicitly has type 'any' because it does not have a type annotation.
index.ts(9,15): error TS7009: 'new' expression, whose target lacks a construct signature, implicitly has an 'any' type.`,
      code: `class Cobbler {
  static readonly maxJobs = 2;
  jobs = 0;

  constructor(readonly name: string) {}

  take(): boolean {
    if (this.jobs >= Cobbler.maxJobs) {
      return false;
    }
    this.jobs++;
    return true;
  }
}

const cobbler = new Cobbler("Nadia");
console.log([1, 2, 3].map(() => cobbler.take()));
console.log(cobbler.name, cobbler.jobs, Object.keys(cobbler));`,
      compilerResult: `No errors.`,
      output: `[ true, true, false ]
Nadia 2 [ 'name', 'jobs' ]`,
      note: `Search for places that pass a method around, such as onClick = shop.take. They had the same this problem before. The conversion is a good moment to find them.`
    }
  ]
};

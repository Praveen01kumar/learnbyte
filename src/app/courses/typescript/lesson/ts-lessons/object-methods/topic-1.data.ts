import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Listing what an object contains`,
  level: `beginner`,
  paragraphs: [
    `Three methods turn an object into an array. Object.keys gives the property names, Object.values the values and Object.entries pairs of both. Once you have an array, everything you know about map, filter and for...of applies.`,
    `All three look at the object's own, enumerable properties with string keys. Inherited members, such as methods from a class, are left out. So are symbol keys.`,
    `The order is fixed by the language. Keys that look like whole numbers come first, in ascending order, followed by the other strings in the order in which they were created. You can rely on that, but if the order matters to your users, an array says so more clearly.`
  ],
  analogy: `Emptying a toolbox onto the bench gives you three ways to take stock: read the labels of the compartments, lay out the tools, or lay out each tool next to its label.`,
  wrongCode: `const oven = { program: "bread", celsius: 230 };

for (const setting of oven) {
  console.log(setting);
}`,
  compilerError: `index.ts(3,23): error TS2488: Type '{ program: string; celsius: number; }' must have a '[Symbol.iterator]()' method that returns an iterator.`,
  code: `const oven = { program: "bread", celsius: 230, steam: true };

console.log(Object.keys(oven));
console.log(Object.values(oven));
for (const [setting, value] of Object.entries(oven)) {
  console.log(setting.padEnd(8), value);
}

console.log(Object.keys({ b: 1, 10: 1, a: 1, 2: 1 }).join(" "));`,
  compilerResult: `No errors.`,
  output: `[ 'program', 'celsius', 'steam' ]
[ 'bread', 230, true ]
program  bread
celsius  230
steam    true
2 10 b a`,
  note: `Plain objects are not iterable, which is what TS2488 in the wrong version tells you. Object.entries is the bridge between an object and for...of.`,
  mistakes: [
    `Using for...in for the same purpose. It also visits inherited enumerable properties, so you need an extra check in every loop.`,
    `Counting properties with length. Objects have no length; write Object.keys(record).length.`
  ],
  edgeCases: [
    `Each call builds a new array. In a loop that runs often, call it once in front of the loop and keep the result.`
  ],
  subsections: [
    {
      heading: `1.1 Why Object.keys returns string[]`,
      level: `beginner`,
      paragraphs: [
        `You have an object with two known properties and get string[] from Object.keys. The compiler is being careful. An interface says which properties an object has at least, and structural typing allows more. If the return type were "program" or "celsius" only, a wider object passed under that interface would prove it wrong.`,
        `When you know that an object contains nothing else, because you created it a few lines above, a small helper with an assertion is a fair solution. Do not use it on objects that come from outside.`
      ],
      analogy: `A guest list with two names tells you who was invited. If you want to know who is in the room, you have to look, and somebody may have brought a friend.`,
      wrongCode: `interface Recipe {
  flour: number;
  water: number;
}
const dough: Recipe = { flour: 500, water: 330 };

for (const part of Object.keys(dough)) {
  console.log(part, dough[part]);
}`,
      compilerError: `index.ts(8,21): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type 'Recipe'.
  No index signature with a parameter of type 'string' was found on type 'Recipe'.`,
      code: `interface Recipe {
  flour: number;
  water: number;
}

function keysOf<T extends object>(value: T): (keyof T)[] {
  return Object.keys(value) as (keyof T)[];
}

const dough: Recipe = { flour: 500, water: 330 };
for (const part of keysOf(dough)) {
  console.log(part, dough[part] * 2);
}

const labelled = { flour: 400, water: 300, note: "wet" };
const alsoRecipe: Recipe = labelled;
console.log(Object.keys(alsoRecipe));`,
      compilerResult: `No errors.`,
      output: `flour 1000
water 660
[ 'flour', 'water', 'note' ]`,
      note: `The last line shows the reason for the rule. The type says two properties, and the object has three.`
    },
    {
      heading: `1.2 Values of an interface become any`,
      level: `intermediate`,
      paragraphs: [
        `Here is a trap that no error message announces. Object.values and Object.entries have two declarations each. The first is generic and wants a type with an index signature. The second accepts anything and returns any.`,
        `Type aliases and object literals satisfy the first declaration through the implicit index signature. Interfaces do not, since they are open to merging, so the compiler falls through to the second one and your values are any. From that point typos in method names compile.`,
        `There are three cures. Spread the object first, Object.values({ ...scores }), because the fresh object has an anonymous type that satisfies the first declaration. Annotate the variable that receives the array, which restores a type but is not verified against the interface. Or use a helper like valuesOf below, which derives the value type from the object. A bare type argument does not help: Object.values<number>(scores) is rejected.`
      ],
      analogy: `At passport control there is a lane with a scanner and a lane where everybody is waved through. You are sent to the second because your document has a blank page at the end, and nobody mentions it.`,
      wrongCode: `interface Scores {
  anna: number;
  piotr: number;
}
const scores: Scores = { anna: 31, piotr: 27 };

for (const score of Object.values(scores)) {
  console.log(score.toUpperCase());
}`,
      compilerError: `No compiler error. At runtime:
TypeError: score.toUpperCase is not a function`,
      code: `interface Scores {
  anna: number;
  piotr: number;
}

function valuesOf<T extends object>(value: T): T[keyof T][] {
  return Object.values(value);
}

const scores: Scores = { anna: 31, piotr: 27 };
const points = valuesOf(scores);

console.log(points.map((score) => score.toFixed(1)).join(" "));
console.log(points.reduce((sum, score) => sum + score, 0));`,
      compilerResult: `No errors.`,
      output: `31.0 27.0
58`,
      note: `Hover over the result of Object.values once in a while. If it says any[], you are working without a net.`
    }
  ]
};

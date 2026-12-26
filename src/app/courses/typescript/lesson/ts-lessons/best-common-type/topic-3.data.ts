import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Conditional expressions`,
  level: `intermediate`,
  paragraphs: [
    `The operator with ? and : has two results and one type. The candidates are the two branches, and the procedure is the same: remove what is covered, join the rest.`,
    `If both branches have the same type, you do not notice anything. If they differ, you get a union that you carry along until you narrow it. A ternary that returns text in one case and a number in the other is rarely a good idea for this reason. Often a small change to one branch is all it takes.`,
    `For a const the literal types of the branches are kept. const size = big ? "L" : "S" has the type "L" | "S", which is precise enough for a function that only accepts these two.`
  ],
  analogy: `A fork in the road leads to the lake or to the mountains. As long as you do not know which way you will go, you pack swimming things and boots.`,
  wrongCode: `function ticketPrice(age: number): number {
  const price = age < 6 ? "free" : 14;
  return price * 2;
}`,
  compilerError: `index.ts(3,10): error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.`,
  code: `function ticketPrice(age: number): number {
  const price = age < 6 ? 0 : 14;
  return price * 2;
}

function pickSize(chest: number): string {
  const size = chest > 100 ? "L" : "S";
  const stock = { L: 3, S: 8 };
  return \`\${size}: \${stock[size]} left\`;
}

console.log(ticketPrice(4), ticketPrice(30));
console.log(pickSize(104));`,
  compilerResult: `No errors.`,
  output: `0 28
L: 3 left`,
  note: `stock[size] works only because size has the type "L" | "S". If it were a string, you would get an implicit any error.`,
  mistakes: [
    `Using text as a special value next to numbers. Use 0, undefined or a tagged object, depending on what you mean.`,
    `Nesting ternaries with different types until nobody can say what comes out.`
  ],
  edgeCases: [
    `If one branch throws or returns never, it contributes nothing. never disappears from every union.`
  ],
  subsections: [
    {
      heading: `3.1 The operators ?? and ||`,
      level: `intermediate`,
      paragraphs: [
        `These two also combine two sides. The type of a ?? b is the type of a without null and undefined, joined with the type of b. The left side loses the empty values since in their case the right side is used.`,
        `With || the left side loses the values that are certainly falsy. Be careful with 0 and empty text, because they are replaced as well at run time, even though the type does not show it.`
      ],
      analogy: `"Take the umbrella from the hall, or else mine from the car." Afterwards you have an umbrella in any case, just not necessarily the one from the hall.`,
      wrongCode: `const stored = new Map([["volume", 0]]);

const volume = stored.get("volume") ?? "default";
console.log(volume.toFixed(1));`,
      compilerError: `index.ts(4,20): error TS2339: Property 'toFixed' does not exist on type 'number | "default"'.
  Property 'toFixed' does not exist on type '"default"'.`,
      code: `const stored = new Map([["volume", 0]]);

const volume = stored.get("volume") ?? 50;
const brightness = stored.get("brightness") ?? 70;
const wrongWay = stored.get("volume") || 50;

console.log(volume.toFixed(1), brightness);
console.log(wrongWay);`,
      compilerResult: `No errors.`,
      output: `0.0 70
50`,
      note: `Both versions of volume have the type number. The type does not tell you that || has thrown away a valid zero.`
    },
    {
      heading: `3.2 Two object shapes in one expression`,
      level: `intermediate`,
      paragraphs: [
        `If the branches are object literals with different properties, the same completion takes place as in arrays. The missing properties become optional with the type undefined, and you can test for them.`,
        `A pattern that is seen often is spreading a conditional object into a larger one. The result has an optional property, and that is precisely what you want for optional settings.`
      ],
      analogy: `The breakfast order for room 4 says coffee, the one for room 5 says tea and honey. The kitchen uses one form for both, and for room 4 the field for honey remains blank.`,
      wrongCode: `const outdoors = [12, 30].length > 1;
const setup = outdoors ? { seats: 40, tent: true } : { seats: 25 };

const tent: boolean = setup.tent;`,
      compilerError: `index.ts(4,7): error TS2322: Type 'boolean | undefined' is not assignable to type 'boolean'.
  Type 'undefined' is not assignable to type 'boolean'.`,
      code: `function describeSetup(outdoors: boolean): string {
  const setup = outdoors ? { seats: 40, tent: true } : { seats: 25 };
  const request = { ...setup, ...(setup.tent ? { heaters: 2 } : {}) };
  return \`\${request.seats} seats, heaters: \${request.heaters ?? "none"}\`;
}

console.log(describeSetup(true));
console.log(describeSetup(false));`,
      compilerResult: `No errors.`,
      output: `40 seats, heaters: 2
25 seats, heaters: none`,
      note: `The type boolean | undefined stands for "true, false or not mentioned". If the distinction means nothing to you, write tent: false in the second branch.`
    }
  ]
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Arrow function syntax and its two kinds of body`,
  level: `beginner`,
  paragraphs: [
    `An arrow function has parameters on the left, the arrow, and a body on the right. The body comes in two kinds. A single expression is evaluated and returned without the word return. A block in braces can hold several statements, and then nothing is returned unless you write return yourself.`,
    `TypeScript adds annotations in the usual places: after each parameter, and after the closing parenthesis for the result. As soon as you annotate anything on the left, the parentheses are required, even around a single parameter.`,
    `Pick the short form when the function is one thought. When you need a variable or an if, open the braces. Squeezing three conditions into one expression to avoid them is no win for the reader.`
  ],
  analogy: `Asking "how far?" and hearing "nine kilometres" is the short form. Asking for directions gets you several sentences, and you only know the answer if the person actually finishes with one.`,
  diagram: `(litres: number, price: number): string  =>  (litres * price).toFixed(2)
 \\____________ ____________/     \\__ _/       \\___________ ___________/
         parameters          return type      expression body, returned`,
  wrongCode: `const fuelCost = (litres: number, price: number): string => {
  (litres * price).toFixed(2);
};`,
  compilerError: `index.ts(1,51): error TS2355: A function whose declared type is neither 'void' nor 'any' must return a value.`,
  code: `const fuelCost = (litres: number, price: number): string => (litres * price).toFixed(2);

const tripCost = (km: number, litresPer100: number): string => {
  const litres = (km / 100) * litresPer100;
  return fuelCost(litres, 1.8);
};

console.log(fuelCost(40, 1.8));
console.log(tripCost(250, 6));`,
  compilerResult: `No errors.`,
  output: `72.00
27.00`,
  note: `The written return type string is what exposes the missing return. Without it the arrow would be inferred as returning void, and the error would wait at the first place that uses the result.`,
  mistakes: [
    `Adding braces to a one-line arrow for a quick console.log and forgetting to add return as well. It is probably the most common arrow bug there is.`,
    `Breaking the line before the arrow. JavaScript requires => to be on the same line as the closing parenthesis.`
  ],
  edgeCases: [
    `An arrow at the start of a larger expression often needs parentheses. fallback || () => 1 is a syntax error, fallback || (() => 1) is fine.`
  ],
  subsections: [
    {
      heading: `1.1 Returning an object literal`,
      level: `beginner`,
      paragraphs: [
        `Braces after the arrow always open a block. So () => { cups: 2 } is not an object. JavaScript reads cups as a label in front of the expression 2, and the function returns undefined. With two properties it becomes a plain syntax error, which is the luckier case.`,
        `Wrap the object in parentheses and it is an expression again. When the arrow has a declared result type, the compiler catches the mistake for you.`
      ],
      analogy: `An envelope with the letter in it and an envelope with "letter" written on it feel the same in your hand. Only one of them tells the recipient something.`,
      wrongCode: `interface Brew {
  cups: number;
}

const brewFor = (guests: number): Brew => { cups: guests * 2 };`,
      compilerError: `index.ts(5,35): error TS2355: A function whose declared type is neither 'void' nor 'any' must return a value.`,
      code: `interface Brew {
  cups: number;
  minutes: number;
}

const brewFor = (guests: number): Brew => ({ cups: guests * 2, minutes: 4 + guests });

const { cups, minutes } = brewFor(3);
console.log(\`\${cups} cups, ready in \${minutes} minutes\`);
console.log([1, 2].map((guests) => ({ guests, ...brewFor(guests) })));`,
      compilerResult: `No errors.`,
      output: `6 cups, ready in 7 minutes
[
  { guests: 1, cups: 2, minutes: 5 },
  { guests: 2, cups: 4, minutes: 6 }
]`,
      note: `In a map callback without a declared type nobody complains, and you end up with a list full of undefined. If that happens to you, look for the missing parentheses first.`
    },
    {
      heading: `1.2 Parameters: defaults, destructuring and unused ones`,
      level: `beginner`,
      paragraphs: [
        `Everything a normal parameter list can do works here as well. You can destructure an object, set a default and collect the rest. Annotate the whole pattern, not the names within it.`,
        `Now and then a callback needs its second parameter and has no use for the first. Name the unused one with a leading underscore. The option noUnusedParameters accepts that spelling as intentional.`
      ],
      analogy: `When you unpack a delivery you take out the two things you ordered and leave the padding in the box. You still had to accept the entire box.`,
      wrongCode: `interface Trail {
  name: string;
  km: number;
}

const signpost = ({ name: string, km: number }): string => \`\${name} \${km} km\`;`,
      compilerError: `index.ts(6,27): error TS7031: Binding element 'string' implicitly has an 'any' type.
index.ts(6,39): error TS7031: Binding element 'number' implicitly has an 'any' type.
index.ts(6,71): error TS2304: Cannot find name 'km'.`,
      code: `interface Trail {
  name: string;
  km: number;
}

const signpost = ({ name, km }: Trail, unit = "km"): string => \`\${name}: \${km} \${unit}\`;
const numbered = (_trail: Trail, index: number): string => \`trail no. \${index + 1}\`;

const trails: Trail[] = [
  { name: "Heron Loop", km: 6 },
  { name: "Old Quarry", km: 11 },
];
console.log(trails.map((trail) => signpost(trail)).join(" | "));
console.log(trails.map(numbered).join(" | "));`,
      compilerResult: `No errors.`,
      output: `Heron Loop: 6 km | Old Quarry: 11 km
trail no. 1 | trail no. 2`,
      note: `Calling trails.map(signpost) directly would pass the index as unit. TypeScript stops you here, because a number does not fit the string default.`
    }
  ]
};

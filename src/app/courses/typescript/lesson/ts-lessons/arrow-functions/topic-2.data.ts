import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Where the types of an arrow come from`,
  level: `beginner`,
  paragraphs: [
    `An arrow gets its types from one of two directions. If you store it in a plain variable, nothing outside knows what it should be, so you annotate the parameters. If you write it where a function type is already expected, for instance as an argument of filter, the parameter types flow in from there and you write none.`,
    `The compiler decides by looking at the position. A position with an expected type is called a contextual position. In it, an annotation on the parameters is allowed and usually only adds noise.`,
    `The result type is inferred in both cases. When you want to pin it, put the annotation between the closing parenthesis and the arrow.`
  ],
  analogy: `A temporary worker on a construction site needs no job description if the foreman hands him a shovel and points at the hole. The same person at the door with no foreman around needs a piece of paper.`,
  wrongCode: `const isHeavy = (crate) => crate.kg > 25;`,
  compilerError: `index.ts(1,18): error TS7006: Parameter 'crate' implicitly has an 'any' type.`,
  code: `interface Crate {
  id: string;
  kg: number;
}

const crates: Crate[] = [
  { id: "A", kg: 31 },
  { id: "B", kg: 12 },
  { id: "C", kg: 26 },
];

const isHeavy = (crate: Crate): boolean => crate.kg > 25;

console.log(crates.filter(isHeavy).map((crate) => crate.id));
console.log(crates.filter(({ kg }) => kg <= 25).length, "light");`,
  compilerResult: `No errors.`,
  output: `[ 'A', 'C' ]
1 light`,
  note: `When you pull a callback out of a method call into a variable, it loses its context. The implicit any error that follows is normal. Add the annotation and go on.`,
  mistakes: [
    `Annotating every callback parameter in map and filter. It repeats what the compiler knows and has to be changed with every refactoring.`,
    `Annotating a callback parameter with any to stop an error. Contextual typing would have given you the right type for free.`
  ],
  edgeCases: [
    `An arrow written inline in a component's render function or a loop is created anew each time. That is cheap, and only matters where code compares functions by identity.`
  ],
  subsections: [
    {
      heading: `2.1 Annotating the variable or the arrow`,
      level: `beginner`,
      paragraphs: [
        `There are two places for the types. You can annotate the arrow itself, or give the variable a function type and leave the arrow bare. The first is natural for a single helper. The second is better when several functions have to share one shape, since the alias states it once.`,
        `Don't do both. Writing every type twice makes the line long and helps nobody.`
      ],
      analogy: `You can write the dimensions on each shelf, or write them once on the plan and cut all shelves by the plan.`,
      wrongCode: `type Grade = (points: number) => "pass" | "fail";

const strict: Grade = (points) => (points >= 60 ? "pass" : "failed");`,
      compilerError: `index.ts(3,35): error TS2322: Type '"pass" | "failed"' is not assignable to type '"pass" | "fail"'.
  Type '"failed"' is not assignable to type '"pass" | "fail"'. Did you mean '"fail"'?`,
      code: `type Grade = (points: number) => "pass" | "fail";

const strict: Grade = (points) => (points >= 60 ? "pass" : "fail");
const lenient: Grade = (points) => (points >= 45 ? "pass" : "fail");

for (const grade of [strict, lenient]) {
  console.log([44, 50, 75].map(grade).join(" "));
}`,
      compilerResult: `No errors.`,
      output: `fail fail pass
fail pass pass`,
      note: `With the alias in place a wrong result is reported right at the arrow. The two literal types in Grade are what catches "failed".`
    },
    {
      heading: `2.2 When the inferred result is too wide`,
      level: `intermediate`,
      paragraphs: [
        `An arrow that returns an object literal gets a type with ordinary property types: strings become string, not the exact word. If the result then goes to a function that expects a literal union, the pieces don't fit, although each value is right.`,
        `Annotate the return type, or build the value where the target type is known. as const on a single property works too, but the return type says more about your intention.`
      ],
      analogy: `"I will bring something to drink" is true and too vague for the host who has to tick off "water, juice or wine" on a list.`,
      wrongCode: `interface Notice {
  tone: "info" | "warning";
  text: string;
}

const post = (notice: Notice): string => \`[\${notice.tone}] \${notice.text}\`;

const lowBattery = (percent: number) => ({ tone: "warning", text: \`\${percent}% left\` });
post(lowBattery(9));`,
      compilerError: `index.ts(9,6): error TS2345: Argument of type '{ tone: string; text: string; }' is not assignable to parameter of type 'Notice'.
  Types of property 'tone' are incompatible.
    Type 'string' is not assignable to type '"info" | "warning"'.`,
      code: `interface Notice {
  tone: "info" | "warning";
  text: string;
}

const post = (notice: Notice): string => \`[\${notice.tone}] \${notice.text}\`;

const batteryNotice = (percent: number): Notice => ({
  tone: percent < 15 ? "warning" : "info",
  text: \`\${percent}% left\`,
});

console.log(post(batteryNotice(9)));
console.log(post(batteryNotice(80)));`,
      compilerResult: `No errors.`,
      output: `[warning] 9% left
[info] 80% left`,
      note: `With the annotation on the arrow, misspelling warning is reported inside batteryNotice, which is where you can do something about it.`
    }
  ]
};

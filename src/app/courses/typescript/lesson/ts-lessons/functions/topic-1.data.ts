import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What TypeScript checks in a function`,
  level: `beginner`,
  paragraphs: [
    `A signature is a contract, and it is tested in two places. At each call, the compiler compares the arguments with the parameters, one position at a time. Inside the body, it assumes the parameters have the promised types and checks that every return statement delivers the promised result.`,
    `The two checks never look at each other. When the compiler examines a call, it reads only the signature, not the body. That is why a wrong body produces an error in the function and a wrong call produces an error at the call. You always know which side broke the contract.`,
    `You must write the parameter types, since nothing in the function says what callers will pass. The return type is optional. Leave it out and it is worked out from the return statements. Write it and the compiler uses it to check your body.`
  ],
  analogy: `A dry cleaner's ticket says what you hand in and what you get back on Thursday. If you bring a bicycle, you are at fault. If they return somebody else's coat, they are.`,
  wrongCode: `function postageCents(grams: number, express: boolean): number {
  const base = grams <= 100 ? 95 : 180;
  return express ? \`\${base + 300}\` : base;
}

postageCents("80", true);`,
  compilerError: `index.ts(3,3): error TS2322: Type 'string | 95 | 180' is not assignable to type 'number'.
  Type 'string' is not assignable to type 'number'.
index.ts(6,14): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
  code: `function postageCents(grams: number, express: boolean): number {
  const base = grams <= 100 ? 95 : 180;
  return express ? base + 300 : base;
}

console.log(postageCents(80, false));
console.log(postageCents(450, true));`,
  compilerResult: `No errors.`,
  output: `95
480`,
  note: `The wrong version contains one mistake on each side of the contract, and you get two separate errors. Fix the body first, because callers may only be complaining about a signature you are about to change.`,
  mistakes: [
    `Leaving a parameter without a type. Under strict that is TS7006, and turning strict off to silence it removes the check at every call as well.`,
    `Believing that the types protect a function from untyped callers. Plain JavaScript or an any can still pass anything.`
  ],
  edgeCases: [
    `Checking a call is cheap, inferring a huge return type is not. For exported functions with complicated results, a written return type also helps compile times.`
  ],
  subsections: [
    {
      heading: `1.1 The number of arguments counts too`,
      level: `beginner`,
      paragraphs: [
        `JavaScript never minds the number of arguments. Extra ones are ignored, missing ones are undefined. TypeScript reports both, because in nearly all cases one of them is a mistake: a parameter was added and an old call was not updated, or two functions with similar names were confused.`,
        `If a parameter really can be left out, the signature has to say so. The lesson on optional and default parameters shows how.`
      ],
      analogy: `A recipe for bread that lists flour, water, salt and yeast is not "mostly done" with three of them. And if you are still holding a banana at the end, you were reading another recipe.`,
      wrongCode: `function bookCourt(court: number, hour: number, member: string): string {
  return \`court \${court} at \${hour}:00 for \${member}\`;
}

bookCourt(3, 18);
bookCourt(3, 18, "Yara", true);`,
      compilerError: `index.ts(5,1): error TS2554: Expected 3 arguments, but got 2.
index.ts(6,26): error TS2554: Expected 3 arguments, but got 4.`,
      code: `function bookCourt(court: number, hour: number, member: string): string {
  return \`court \${court} at \${hour}:00 for \${member}\`;
}

console.log(bookCourt(3, 18, "Yara"));
console.log("parameters expected:", bookCourt.length);`,
      compilerResult: `No errors.`,
      output: `court 3 at 18:00 for Yara
parameters expected: 3`,
      note: `After adding a parameter to a function that is used in forty places, let the compiler make the to-do list. Run tsc and walk through the errors.`
    },
    {
      heading: `1.2 Every path has to return`,
      level: `beginner`,
      paragraphs: [
        `A function that promises a number must give one back on each path. Forget a branch and JavaScript returns undefined. With a written return type, TypeScript reports that the function lacks an ending return statement.`,
        `Without the annotation the compiler shrugs and infers number | undefined. Nothing is wrong in the function, and the error turns up at the callers instead. That difference is the strongest argument for writing return types on functions that other people use.`
      ],
      analogy: `A detour sign that leads you past two turnings and then simply stops is worse than no detour. Drivers need to come out somewhere.`,
      wrongCode: `function finePerDay(kind: string): number {
  if (kind === "dvd") {
    return 50;
  }
  if (kind === "book") {
    return 20;
  }
}`,
      compilerError: `index.ts(1,36): error TS2366: Function lacks ending return statement and return type does not include 'undefined'.`,
      code: `function finePerDay(kind: string): number {
  if (kind === "dvd") return 50;
  if (kind === "book") return 20;
  return 10;
}

const late = [
  { kind: "dvd", days: 2 },
  { kind: "magazine", days: 5 },
];
for (const { kind, days } of late) {
  console.log(\`\${kind}: \${finePerDay(kind) * days} cents\`);
}`,
      compilerResult: `No errors.`,
      output: `dvd: 100 cents
magazine: 50 cents`,
      note: `The option noImplicitReturns reports a forgotten branch in functions that have no written return type as well.`
    }
  ]
};

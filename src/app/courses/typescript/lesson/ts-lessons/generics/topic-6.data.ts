import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Deciding whether to go generic`,
  level: `advanced`,
  paragraphs: [
    `Generics have a price, paid by readers. Every bracket is one more thing to hold in your head, and error messages get longer. So the question is not "could this be generic?", since almost anything could.`,
    `Ask what the compiler would lose without it. If the return type depends on what came in, or two parameters have to agree with each other, a concrete type cannot express that and a generic can. If neither is true, you are adding ceremony.`,
    `Think about readers too. A signature with one well-named parameter is easy. With five, most colleagues will copy an existing call and hope.`
  ],
  analogy: `An adjustable spanner is useful in a toolbox that sees many sizes of bolt. If you own one bicycle with one size, the fixed spanner grips better.`,
  wrongCode: `function overdueNotice<Days extends number>(days: Days): Days {
  return \`Your book is \${days} days late\`;
}`,
  compilerError: `index.ts(2,3): error TS2322: Type 'string' is not assignable to type 'Days'.
  'Days' could be instantiated with an arbitrary type which could be unrelated to 'string'.`,
  code: `function overdueNotice(days: number): string {
  return \`Your book is \${days} days late\`;
}

function latest<Loan extends { daysLate: number }>(loans: Loan[]): Loan | undefined {
  return loans.reduce<Loan | undefined>(
    (worst, loan) => (worst === undefined || loan.daysLate > worst.daysLate ? loan : worst),
    undefined,
  );
}

const loans = [{ title: "Dune Grass", daysLate: 3 }, { title: "Cold Harbour", daysLate: 12 }];
const worst = latest(loans);
console.log(worst?.title, "-", overdueNotice(worst?.daysLate ?? 0));`,
  compilerResult: `No errors.`,
  output: `Cold Harbour - Your book is 12 days late`,
  note: `overdueNotice always makes a string, so there is nothing to relate. latest gives back one of the records it received, so there is.`,
  mistakes: [
    `Going generic for a second use that has not arrived. Adding the parameter later is a small edit, since callers infer it anyway.`,
    `Judging a signature by how clever it looks. The better version is the one a colleague can call without opening the file.`
  ],
  edgeCases: [
    `Removing an unnecessary type parameter from a published library is a breaking change for anybody who wrote the type argument explicitly.`
  ],
  subsections: [
    {
      heading: `6.1 Count the occurrences`,
      level: `intermediate`,
      paragraphs: [
        `A quick test catches most needless generics. Count how often each parameter is mentioned after the brackets. If the answer is one, it connects nothing, and you can replace it by its constraint or by unknown.`,
        `function printAll<T>(items: T[]): void accepts the same arrays as function printAll(items: readonly unknown[]): void, plus the second also takes readonly arrays and is quicker to read. The compiler does not warn you about this, though the typescript-eslint project has a rule for it.`
      ],
      analogy: `A name badge at a party with one guest tells nobody anything. Badges start to matter when there are two people to tell apart.`,
      wrongCode: `function countBlank<T>(cells: T[]): number {
  return cells.filter((cell) => cell === "").length;
}

const row: readonly string[] = ["Mon", "", "Wed", ""];
countBlank(row);`,
      compilerError: `index.ts(6,12): error TS2345: Argument of type 'readonly string[]' is not assignable to parameter of type 'string[]'.
  The type 'readonly string[]' is 'readonly' and cannot be assigned to the mutable type 'string[]'.`,
      code: `function countBlank(cells: readonly unknown[]): number {
  return cells.filter((cell) => cell === "").length;
}

const row: readonly string[] = ["Mon", "", "Wed", ""];
const mixedRow = [4, "", true];

console.log(countBlank(row));
console.log(countBlank(mixedRow));`,
      compilerResult: `No errors.`,
      output: `2
1`,
      note: `The return type counts as an occurrence, also when it is inferred. A parameter that flows out through an unwritten return type is doing its job.`
    },
    {
      heading: `6.2 Generic or union`,
      level: `advanced`,
      paragraphs: [
        `Beginners often reach for a generic when a union would do. Use a union when the function handles a known list of types and the result does not depend on which one came in. Use a generic when the caller needs the exact input type back.`,
        `There is a visible difference inside the body as well. A union can be narrowed branch by branch, and you know every branch. With a generic you know only the condition you set, so your code has to work for types you have never heard of.`
      ],
      analogy: `A repair shop with a sign "phones and tablets" knows both devices and has a drawer for each. A moving company takes whatever you own, never opens the boxes, and promises to deliver the same ones.`,
      wrongCode: `function describeSize<T extends string | string[]>(input: T): T {
  return typeof input === "string" ? \`\${input.length} characters\` : \`\${input.length} entries\`;
}`,
      compilerError: `index.ts(2,3): error TS2322: Type '\`\${number} characters\` | \`\${number} entries\`' is not assignable to type 'T'.
  '\`\${number} characters\` | \`\${number} entries\`' is assignable to the constraint of type 'T', but 'T' could be instantiated with a different subtype of constraint 'string | string[]'.
    Type '\`\${number} characters\`' is not assignable to type 'T'.
      '\`\${number} characters\`' is assignable to the constraint of type 'T', but 'T' could be instantiated with a different subtype of constraint 'string | string[]'.`,
      code: `function describeSize(input: string | string[]): string {
  return typeof input === "string" ? \`\${input.length} characters\` : \`\${input.length} entries\`;
}

function announce<T extends string | string[]>(input: T): T {
  console.log(describeSize(input));
  return input;
}

const tags = announce(["draft", "legal"]);
const slogan = announce("Fresh every morning");
console.log(tags.length, slogan.endsWith("morning"));`,
      compilerResult: `No errors.`,
      output: `2 entries
19 characters
2 true`,
      note: `describeSize always returns a string, so a union is enough. announce returns its input, so the generic earns its place.`
    }
  ]
};

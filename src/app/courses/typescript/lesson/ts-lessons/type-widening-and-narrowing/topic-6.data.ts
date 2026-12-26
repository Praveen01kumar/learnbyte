import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Steering the compiler on purpose`,
  level: `advanced`,
  paragraphs: [
    `Once you know the two movements, you can use them. To keep a type narrow, you prevent widening with const, an annotation or an expected type. To make it wide, you annotate with the general type. To carry a check from one place to another, you give the result a name.`,
    `That last technique needs TypeScript 4.4 or later. You may store a condition in a const, and testing that const later narrows the variables mentioned in the condition. Long conditions get readable names without losing their effect on types.`
  ],
  analogy: `A doctor writes "allergic to nuts" on the chart once. From then on everybody who reads the chart acts on it, and nobody repeats the test.`,
  wrongCode: `function ticketText(name: string | undefined, seat: number | undefined): string {
  let complete = name !== undefined && seat !== undefined;
  if (complete) {
    return \`\${name.toUpperCase()} in seat \${seat}\`;
  }
  return "incomplete";
}`,
  compilerError: `index.ts(4,15): error TS18048: 'name' is possibly 'undefined'.`,
  code: `function ticketText(name: string | undefined, seat: number | undefined): string {
  const complete = name !== undefined && seat !== undefined;
  if (complete) {
    return \`\${name.toUpperCase()} in seat \${seat.toFixed(0)}\`;
  }
  return "incomplete";
}

console.log(ticketText("Eun-ji", 44));
console.log(ticketText("Eun-ji", undefined));`,
  compilerResult: `No errors.`,
  output: `EUN-JI in seat 44
incomplete`,
  note: `One word again: with let the stored condition says nothing about types, because it might have been changed since.`,
  mistakes: [
    `Storing a condition in a const and reassigning one of the tested parameters elsewhere in the function. Either one ends the connection.`,
    `Writing an assertion in a place where an annotation would do. An annotation is checked, an assertion is believed.`
  ],
  edgeCases: [
    `The analysis follows stored conditions through a few levels only. If you build conditions from conditions from conditions, write a guard function.`
  ],
  subsections: [
    {
      heading: `6.1 Choosing a wider type deliberately`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes the inferred type is too narrow. A list whose first entry has no note, a state that begins with "loading", an initial value in reduce. The compiler takes the first value for the whole story, and the second one does not fit.`,
        `State the full type at the start. It is the same idea as the annotation against widening, only used in the opposite direction.`
      ],
      analogy: `Buy the child's coat one size larger. It is meant for the whole winter, not just for the day in the shop.`,
      wrongCode: `const queue = [{ passenger: "Dario", bags: 1, note: undefined }];
queue.push({ passenger: "Sunniva", bags: 2, note: "fragile" });`,
      compilerError: `index.ts(2,45): error TS2322: Type 'string' is not assignable to type 'undefined'.`,
      code: `interface QueueEntry {
  passenger: string;
  bags: number;
  note: string | undefined;
}

const queue: QueueEntry[] = [{ passenger: "Dario", bags: 1, note: undefined }];
queue.push({ passenger: "Sunniva", bags: 2, note: "fragile" });
console.log(queue.map((entry) => entry.note ?? "no note").join(", "));`,
      compilerResult: `No errors.`,
      output: `no note, fragile`,
      note: `If you find yourself fighting the inferred type of a first value, the variable is missing a named type.`
    },
    {
      heading: `6.2 Narrowing without leaving the expression`,
      level: `advanced`,
      paragraphs: [
        `Checks also work within one expression. The right side of && is only evaluated if the left side was truthy, and the checker knows it. The conditional operator narrows in both of its arms, and ?? removes null and undefined from its left side.`,
        `It allows compact code. Be careful with && and numbers, though: a truthiness test removes 0 as well, and then a legitimate zero is treated as if it were missing.`
      ],
      analogy: `"If there is a dog, feed it" needs no second look at whether there is a dog. "If there are any coins, count them" goes wrong when the answer zero would have mattered to you.`,
      wrongCode: `function batteryLabel(percent: number | undefined): string {
  return percent || "unknown";
}`,
      compilerError: `index.ts(2,3): error TS2322: Type 'number | "unknown"' is not assignable to type 'string'.
  Type 'number' is not assignable to type 'string'.`,
      code: `function batteryLabel(percent: number | undefined): string {
  return percent !== undefined ? \`\${percent.toFixed(0)}%\` : "unknown";
}

function sloppyLabel(percent: number | undefined): string {
  return percent ? \`\${percent.toFixed(0)}%\` : "unknown";
}

console.log(batteryLabel(0), batteryLabel(87), batteryLabel(undefined));
console.log(sloppyLabel(0));`,
      compilerResult: `No errors.`,
      output: `0% 87% unknown
unknown`,
      note: `Both functions compile. The last output line shows why a comparison with undefined is the better habit for numbers.`
    }
  ]
};

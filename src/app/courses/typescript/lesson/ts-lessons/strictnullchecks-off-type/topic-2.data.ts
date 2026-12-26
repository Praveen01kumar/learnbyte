import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Failures nobody warned you about`,
  level: `beginner`,
  paragraphs: [
    `The famous symptom is the TypeError. Something returned undefined, the code read a property, and the program stopped. Standard library functions are the main supplier: find, Map.get, match, pop and process.env all may return nothing. Their declarations say so honestly, and with the flag off that part is ignored.`,
    `A crash is the friendly version, though. It has a stack trace and a line number. JavaScript is often willing to carry on with undefined, and then you get a wrong result far away from its cause. Arithmetic gives NaN. String building prints the word undefined into a letter to a customer. Comparisons turn false.`,
    `What makes these hard to find is that the types along the way all look right. You search for a logic error in code that is fine, while the broken value came in three modules earlier.`
  ],
  analogy: `A burst pipe floods the kitchen and you fix it the same day. A slow leak behind the wall makes no noise at all, and the bill arrives when the floor gives way.`,
  wrongCode: `interface Berth {
  code: string;
  metres: number;
}

const berths: Berth[] = [{ code: "A1", metres: 9 }];

function lengthOf(code: string): number {
  return berths.find((berth) => berth.code === code).metres;
}

console.log(lengthOf("A1"));
console.log(lengthOf("B4"));`,
  compilerError: `No compiler error. At runtime:
9
TypeError: Cannot read properties of undefined (reading 'metres')`,
  code: `interface Berth {
  code: string;
  metres: number;
}

const berths: Berth[] = [{ code: "A1", metres: 9 }];

function lengthOf(code: string): number {
  const berth = berths.find((candidate) => candidate.code === code);
  if (!berth) {
    throw new Error(\`No berth \${code} in this marina\`);
  }
  return berth.metres;
}

console.log(lengthOf("A1"));
try {
  lengthOf("B4");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
  compilerResult: `No errors.`,
  output: `9
No berth B4 in this marina`,
  note: `Both versions stop on an unknown berth. Only one tells the person on call what was missing.`,
  mistakes: [
    `Wrapping the crash site in try/catch and moving on. The missing value is still produced, and some other caller will meet it.`,
    `Believing that good test coverage makes up for the flag. Tests cover the cases you thought of, and missing values come from the ones you did not.`
  ],
  edgeCases: [
    `Unit tests often use complete sample data, so undefined shows up first in production, where records are older and messier.`
  ],
  subsections: [
    {
      heading: `2.1 Totals that become NaN`,
      level: `beginner`,
      paragraphs: [
        `undefined in arithmetic produces NaN, and NaN swallows everything it touches. One missing entry in a list of a thousand spoils the sum. null behaves differently again: it counts as 0, so the total looks plausible and is wrong.`,
        `Neither throws. If the number ends up in a report, somebody outside your team will be the one to notice.`
      ],
      analogy: `One smudged figure on a shopping list, and the calculator says "error" for the whole trip. With null it is sneakier: the item goes through at a price of zero.`,
      wrongCode: `interface Shift {
  worker: string;
  hours?: number;
}

const week: Shift[] = [{ worker: "Ivo", hours: 8 }, { worker: "Nele" }, { worker: "Sam", hours: 6 }];

let total = 0;
for (const shift of week) {
  total += shift.hours;
}
console.log("hours to pay:", total);`,
      compilerError: `No compiler error. At runtime:
hours to pay: NaN`,
      code: `interface Shift {
  worker: string;
  hours?: number;
}

const week: Shift[] = [{ worker: "Ivo", hours: 8 }, { worker: "Nele" }, { worker: "Sam", hours: 6 }];

let total = 0;
const unfilled: string[] = [];
for (const { worker, hours } of week) {
  if (hours === undefined) {
    unfilled.push(worker);
  } else {
    total += hours;
  }
}
console.log("hours to pay:", total);
console.log("ask for a timesheet:", unfilled.join(", "));`,
      compilerResult: `No errors.`,
      output: `hours to pay: 14
ask for a timesheet: Nele`,
      note: `Writing hours ?? 0 would compile as well and would quietly underpay Nele. The error is a question about the business, so answer that question.`
    },
    {
      heading: `2.2 Optional parameters used as if required`,
      level: `intermediate`,
      paragraphs: [
        `A question mark on a parameter tells callers they may leave it out. With the flag off, the function body gets no reminder of that promise. The parameter looks like a plain string inside, and the function works until the first caller takes the offer.`,
        `The person who wrote the optional parameter usually knew. It is the later edit, made by someone looking only at the body, that adds the unguarded use.`
      ],
      analogy: `A restaurant prints "bookings optional" on its card and then trains the host to ask every guest for a booking number. It goes well until someone walks in from the street.`,
      wrongCode: `function fileName(report: string, suffix?: string): string {
  return report + "-" + suffix.toLowerCase() + ".pdf";
}

console.log(fileName("audit", "FINAL"));
console.log(fileName("audit"));`,
      compilerError: `No compiler error. At runtime:
audit-final.pdf
TypeError: Cannot read properties of undefined (reading 'toLowerCase')`,
      code: `function fileName(report: string, suffix?: string): string {
  const ending = suffix ? \`-\${suffix.toLowerCase()}\` : "";
  return \`\${report}\${ending}.pdf\`;
}

console.log(fileName("audit", "FINAL"));
console.log(fileName("audit"));`,
      compilerResult: `No errors.`,
      output: `audit-final.pdf
audit.pdf`,
      note: `Without the toLowerCase call, the wrong version would not even crash. It would create a file called audit-undefined.pdf.`
    }
  ]
};

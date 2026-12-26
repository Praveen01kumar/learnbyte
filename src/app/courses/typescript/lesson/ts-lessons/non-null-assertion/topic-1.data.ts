import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What the postfix exclamation mark does`,
  level: `beginner`,
  paragraphs: [
    `Written after an expression, ! tells the compiler to remove null and undefined from its type. If ticket has the type Ticket | undefined, then ticket! has the type Ticket. All the rest stays the same: the value, the other members of the union, the order of evaluation.`,
    `It belongs to the family of type assertions, like the keyword as. You state something, and the compiler takes your word for it. It is narrower than as, though, for you cannot turn a string into a number with it.`,
    `Two important properties follow. First, there is no check. Second, it applies to one expression only. On the next line the variable has its original type again, unless you store the result.`
  ],
  analogy: `You tell the porter "she is expecting me", and he lets you through. He does not call upstairs. If nobody is there, you find that out in front of a locked door.`,
  wrongCode: `interface Ticket {
  seat: string;
}

function findTicket(code: string): Ticket | undefined {
  return code === "K7" ? { seat: "Row 7" } : undefined;
}

console.log(findTicket("K7").seat);`,
  compilerError: `index.ts(9,13): error TS2532: Object is possibly 'undefined'.`,
  code: `interface Ticket {
  seat: string;
}

function findTicket(code: string): Ticket | undefined {
  return code === "K7" ? { seat: "Row 7" } : undefined;
}

console.log(findTicket("K7")!.seat);`,
  compilerResult: `No errors.`,
  emittedJs: `function findTicket(code) {
    return code === "K7" ? { seat: "Row 7" } : undefined;
}
console.log(findTicket("K7").seat);`,
  output: `Row 7`,
  note: `Compare the last line with the emitted JavaScript. The mark is gone, and what remains is precisely the call the compiler warned you about in the wrong version.`,
  mistakes: [
    `Believing that ! converts or repairs a value. A missing value stays missing.`,
    `Treating the mark as the shorter version of ?. in chains. The one stops safely, the other goes on and crashes.`
  ],
  edgeCases: [
    `With strictNullChecks off, null and undefined are not in the types at all. The operator is then accepted and has no effect.`
  ],
  subsections: [
    {
      heading: `1.1 Only null and undefined are removed`,
      level: `beginner`,
      paragraphs: [
        `The operator does not touch other members of a union. string | number | null becomes string | number, and you still have to find out which of the two it is. Empty strings, zero and NaN are normal values and are not its business.`,
        `The result type corresponds to the utility type NonNullable. In generic code you even see that name when you hover over the expression.`
      ],
      analogy: `Sieving flour takes out the lumps. It does not turn wheat into rye.`,
      wrongCode: `function describeSize(size: string | number | null): string {
  return size!.toUpperCase();
}`,
      compilerError: `index.ts(2,16): error TS2339: Property 'toUpperCase' does not exist on type 'string | number'.
  Property 'toUpperCase' does not exist on type 'number'.`,
      code: `function describeSize(size: string | number | null): string {
  const known: string | number = size!;
  return typeof known === "string" ? known.toUpperCase() : \`EU \${known}\`;
}

console.log(describeSize("xl"));
console.log(describeSize(42));`,
      compilerResult: `No errors.`,
      output: `XL
EU 42`,
      note: `The error in the wrong version no longer mentions null. It complains about number, which is the part that a mark cannot argue away.`
    },
    {
      heading: `1.2 Nothing is checked at runtime`,
      level: `intermediate`,
      paragraphs: [
        `Because the mark is erased, a wrong assertion does not fail where you wrote it. It fails where the value is first used in a way that undefined does not permit. That can be the same line, or it can be another file.`,
        `Passing the value on is the critical case. The parameter of the next function says string, and whoever debugs that function starts by trusting its signature.`
      ],
      analogy: `You put an empty envelope in the post with "contract enclosed" written on it. The post office does its job. The trouble begins three days later on somebody else's desk.`,
      wrongCode: `const phoneBook = new Map([["Greta", "0151-22"]]);

function dial(number: string): string {
  return "calling " + number.replace("-", "");
}

const number = phoneBook.get("Gerta")!;
console.log("found it");
console.log(dial(number));`,
      compilerError: `No compiler error. At runtime:
found it
TypeError: Cannot read properties of undefined (reading 'replace')`,
      code: `const phoneBook = new Map([["Greta", "0151-22"]]);

function dial(number: string): string {
  return "calling " + number.replace("-", "");
}

function call(name: string): string {
  const number = phoneBook.get(name);
  return number === undefined ? \`no entry for \${name}\` : dial(number);
}

console.log(call("Gerta"));
console.log(call("Greta"));`,
      compilerResult: `No errors.`,
      output: `no entry for Gerta
calling 015122`,
      note: `In the wrong version "found it" is printed first. The stack trace then points into dial, and dial is innocent.`
    }
  ]
};

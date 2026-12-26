import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Stop three: values that may be missing`,
  level: `intermediate`,
  paragraphs: [
    `Most crashes in JavaScript are a property read on something that was not there. With strictNullChecks on, which strict includes, null and undefined are separate types. If a value may be absent, its type has to say so, and the compiler will not let you use it until you have dealt with the absent case.`,
    `How does it know you dealt with it? It follows the control flow. After an if that returns early on undefined, the variable's type is narrower on the lines below. No annotation is needed; the checker works out the type again at every point where you read the variable.`,
    `Two lessons take the setting apart. One is about working comfortably with the flag on, the other about what goes unnoticed with it off and how to get an old code base out of that state.`
  ],
  analogy: `An assembly manual that marks some bags of screws as "included in the deluxe version only" makes you check the box first. A manual without that mark lets you find out with the shelf half built.`,
  wrongCode: `const extensions = new Map([["reception", 100], ["workshop", 142]]);
const kitchen: number = extensions.get("kitchen");`,
  compilerError: `index.ts(2,7): error TS2322: Type 'number | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.`,
  code: `const extensions = new Map([["reception", 100], ["workshop", 142]]);

function dial(room: string): string {
  const extension = extensions.get(room);
  if (extension === undefined) {
    return \`\${room}: no phone\`;
  }
  return \`\${room}: dialling \${extension.toFixed(0)}\`;
}

console.log(dial("workshop"));
console.log(dial("kitchen"));`,
  compilerResult: `No errors.`,
  output: `workshop: dialling 142
kitchen: no phone`,
  note: `Handle the missing case first and return. The rest of the function then works with a plain number and stays flat.`,
  mistakes: [
    `Testing with if (value) when 0 or an empty string is a legal value. Compare with undefined instead.`,
    `Making every property optional because one screen does not have the data yet. The absence then has to be handled in every other screen.`
  ],
  edgeCases: [
    `Narrowing of a let variable is lost inside a callback created after the check, since the callback may run after a reassignment. Copy the value into a const and the problem is gone.`
  ],
  subsections: [
    {
      heading: `3.1 The exclamation mark that checks nothing`,
      level: `intermediate`,
      paragraphs: [
        `Put an exclamation mark after an expression and TypeScript removes null and undefined from its type. It performs no check, and the character does not even appear in the JavaScript.`,
        `That makes it a promise you give to the compiler. Some promises are sound, for example when you set the value two lines earlier through a path the checker cannot follow. Many are wishes. Non-null Assertion Operator sorts the first group from the second.`
      ],
      analogy: `Telling the airline "my passport is in my bag" gets you through the first desk. The officer at the gate will still want to see it.`,
      wrongCode: `const badges = new Map([["nora", { colour: "blue" }]]);
const visitor = badges.get("otto")!;
console.log("found a badge");
console.log(visitor.colour);`,
      compilerError: `No compiler error. At runtime:
found a badge
TypeError: Cannot read properties of undefined (reading 'colour')`,
      code: `const badges = new Map([["nora", { colour: "blue" }]]);

function badgeColour(name: string): string {
  const badge = badges.get(name);
  if (!badge) {
    return "print a visitor badge";
  }
  return badge.colour;
}

console.log(badgeColour("nora"));
console.log(badgeColour("otto"));
console.log(badges.get("nora")!.colour);`,
      compilerResult: `No errors.`,
      emittedJs: `const badges = new Map([["nora", { colour: "blue" }]]);
function badgeColour(name) {
    const badge = badges.get(name);
    if (!badge) {
        return "print a visitor badge";
    }
    return badge.colour;
}
console.log(badgeColour("nora"));
console.log(badgeColour("otto"));
console.log(badges.get("nora").colour);`,
      output: `blue
print a visitor badge
blue`,
      note: `Compare the last line with the emitted JavaScript: the mark is gone. If the entry were missing, nothing would step in.`
    },
    {
      heading: `3.2 Missing for a reason: use variants`,
      level: `advanced`,
      paragraphs: [
        `An optional property says "this may be missing" and nothing about when. Often you do know when. A paid order has a receipt number, an unpaid one never does. Several optional properties that come and go together are a hint that you have two shapes pretending to be one.`,
        `Split them into a union with a shared literal field and impossible combinations stop compiling. Discriminated Unions builds whole state machines on this idea.`
      ],
      analogy: `A form with "if married, fill in lines 7 to 9" printed on one page gets half-filled answers. Two separate forms do not.`,
      wrongCode: `type Payment =
  | { state: "open"; dueInDays: number }
  | { state: "paid"; receipt: string };

const broken: Payment = { state: "paid", dueInDays: 5 };`,
      compilerError: `index.ts(5,42): error TS2322: Type '{ state: "paid"; dueInDays: number; }' is not assignable to type 'Payment'.
  Object literal may only specify known properties, and 'dueInDays' does not exist in type '{ state: "paid"; receipt: string; }'.`,
      code: `type Payment =
  | { state: "open"; dueInDays: number }
  | { state: "paid"; receipt: string };

function line(payment: Payment): string {
  return payment.state === "paid"
    ? \`receipt \${payment.receipt}\`
    : \`due in \${payment.dueInDays} days\`;
}

const history: Payment[] = [
  { state: "paid", receipt: "R-771" },
  { state: "open", dueInDays: 12 },
];
console.log(history.map(line).join("\\n"));`,
      compilerResult: `No errors.`,
      output: `receipt R-771
due in 12 days`,
      note: `Ask "can these two fields ever disagree?" If yes, and it would be a bug, use a union.`
    }
  ]
};

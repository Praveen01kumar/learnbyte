import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Tests the compiler accepts as proof`,
  level: `beginner`,
  paragraphs: [
    `Your job is to write a condition which rules out absence, and the checker's job is to follow it. It recognises a fixed set of patterns: comparisons with ===, !==, == and !=, truthiness, typeof, instanceof, in, switch, and calls to type predicates. It then works out a type for each branch.`,
    `What it does not do is understand your intentions. If you compute a boolean in some distant helper that returns plain boolean, the knowledge stays there. The check has to be visible in the condition, or be expressed in the helper's return type.`,
    `Shape matters too. An early return handles the odd case at the top and leaves the main path unindented. Nested ifs give the same safety and worse reading.`
  ],
  analogy: `A bouncer who has seen your ticket lets you pass. Telling him that your friend saw the ticket yesterday does not work, unless your friend is a person he has agreed to trust.`,
  wrongCode: `interface Shipment {
  arrivedOn?: string;
}

function hasArrived(shipment: Shipment): boolean {
  return shipment.arrivedOn !== undefined;
}

function year(shipment: Shipment): string {
  return hasArrived(shipment) ? shipment.arrivedOn.slice(0, 4) : "pending";
}`,
  compilerError: `index.ts(10,33): error TS18048: 'shipment.arrivedOn' is possibly 'undefined'.`,
  code: `interface Shipment {
  arrivedOn?: string;
}

function year(shipment: Shipment): string {
  const { arrivedOn } = shipment;
  if (arrivedOn === undefined) {
    return "pending";
  }
  return arrivedOn.slice(0, 4);
}

console.log(year({ arrivedOn: "2023-11-02" }));
console.log(year({}));`,
  compilerResult: `No errors.`,
  output: `2023
pending`,
  note: `Destructuring the property into a const first gives you a short name and a value that cannot change under the checker's feet.`,
  mistakes: [
    `Moving a null check into a helper returning boolean. Use a type predicate, or keep the comparison inline.`,
    `Testing typeof value === "object" and forgetting that null passes that test in JavaScript. The compiler remembers and keeps null in the type.`
  ],
  edgeCases: [
    `A condition stored in a const, such as const known = arrivedOn !== undefined, does narrow when you test it later, since 4.4, provided the tested variable is a const, a readonly property or a parameter that is never reassigned.`
  ],
  subsections: [
    {
      heading: `2.1 One comparison for both: == null`,
      level: `beginner`,
      paragraphs: [
        `Loose equality has a bad name, and there is one place where it is the clearest tool. value == null is true for null and for undefined and for nothing else. No 0, no empty string, no false. The checker knows this and removes both members at once.`,
        `Many lint configurations that forbid == make an exception for exactly this comparison.`
      ],
      analogy: `Asking "did anything arrive?" covers both the empty envelope and the envelope that was never sent. For planning dinner, you do not care which it was.`,
      wrongCode: `function trimNote(note: string | null | undefined): string {
  if (note !== undefined) {
    return note.trim();
  }
  return "no note";
}`,
      compilerError: `index.ts(3,12): error TS18047: 'note' is possibly 'null'.`,
      code: `function trimNote(note: string | null | undefined): string {
  if (note == null) {
    return "no note";
  }
  return \`"\${note.trim()}"\`;
}

console.log(trimNote(null));
console.log(trimNote(undefined));
console.log(trimNote("  ring twice "));
console.log(trimNote(""));`,
      compilerResult: `No errors.`,
      output: `no note
no note
"ring twice"
""`,
      note: `The last call shows the benefit over a truthiness test: an empty note is still a note.`
    },
    {
      heading: `2.2 When a truthiness test drops real values`,
      level: `intermediate`,
      paragraphs: [
        `if (value) narrows away null and undefined, and it also sends 0, NaN, "" and false down the other path. The compiler is satisfied, since every remaining type is correct. The bug is in the meaning, so nobody warns you.`,
        `Truthiness is fine for objects and arrays, which are always truthy. For numbers, strings and booleans, compare explicitly.`
      ],
      analogy: `A cashier who treats "zero coins in the drawer" and "drawer missing" as the same event will call the police on a quiet morning.`,
      wrongCode: `function stockLabel(count: number | undefined): string {
  if (count) {
    return \`\${count} in stock\`;
  }
  return "never counted";
}

console.log(stockLabel(7));
console.log(stockLabel(0));`,
      compilerError: `No compiler error. At runtime:
7 in stock
never counted`,
      code: `function stockLabel(count: number | undefined): string {
  if (count === undefined) {
    return "never counted";
  }
  return count === 0 ? "sold out" : \`\${count} in stock\`;
}

console.log(stockLabel(7));
console.log(stockLabel(0));
console.log(stockLabel(undefined));`,
      compilerResult: `No errors.`,
      output: `7 in stock
sold out
never counted`,
      note: `typescript-eslint has a rule for this, strict-boolean-expressions. It is noisy at first and finds this bug reliably.`
    }
  ]
};

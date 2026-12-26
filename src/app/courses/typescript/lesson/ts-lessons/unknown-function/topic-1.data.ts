import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A parameter that accepts everything`,
  level: `beginner`,
  paragraphs: [
    `Every value is assignable to unknown. A function with a parameter value: unknown can therefore be called with a string, null, a promise or nothing sensible at all, and no caller ever needs an assertion.`,
    `Inside the function the picture is reversed. You cannot read properties, call the value, or calculate with it. The compiler reports TS18046, "is of type 'unknown'", until you have tested what it is. Every test narrows the type for the code behind it, and in the final branch you have a real string or number in your hands.`,
    `This is a fair division of labour. The caller is free, the function is careful. A parameter of type any gives both sides freedom and nobody the responsibility.`
  ],
  analogy: `The lost property office takes everything: umbrellas, keys, a trombone. Whoever works there opens the bag before writing "contains laptop" on the label.`,
  wrongCode: `function shelfLabel(item: unknown): string {
  return item.toUpperCase();
}`,
  compilerError: `index.ts(2,10): error TS18046: 'item' is of type 'unknown'.`,
  code: `function shelfLabel(item: unknown): string {
  if (typeof item === "string") return \`text: \${item.toUpperCase()}\`;
  if (typeof item === "number") return \`number: \${item.toFixed(1)}\`;
  if (item instanceof Date) return \`date: \${item.toISOString().slice(0, 10)}\`;
  return "something else";
}

console.log(shelfLabel("umbrella"));
console.log(shelfLabel(42));
console.log(shelfLabel(new Date("2024-03-09T00:00:00Z")));
console.log(shelfLabel(undefined));`,
  compilerResult: `No errors.`,
  output: `text: UMBRELLA
number: 42.0
date: 2024-03-09
something else`,
  note: `Always write the last line for "something else". With unknown there is no complete list of cases, so the leftover case is not a theoretical one.`,
  mistakes: [
    `Declaring a parameter unknown when the function supports only strings and numbers. Then string | number is the truth, and wrong calls are found at compile time.`,
    `Beginning the function with an assertion such as item as string. That is any with more letters.`
  ],
  edgeCases: [
    `A union such as string | unknown collapses to unknown. Listing further members documents nothing for the compiler.`
  ],
  subsections: [
    {
      heading: `1.1 What you may do without a test`,
      level: `beginner`,
      paragraphs: [
        `Not everything is forbidden. You may compare with ===, apply typeof, pass the value to another function that takes unknown, store it, and turn it into text with String(value) or a template string. These operations work for practically all values.`,
        `That suffices for a surprising number of functions. A cache, an event queue or a comparison helper moves values around and never looks into them.`
      ],
      analogy: `A removal firm may carry sealed boxes, count and stack them. To pack the glasses more carefully, it would have to open one.`,
      wrongCode: `function isDouble(a: unknown, b: unknown): boolean {
  return a === b * 2;
}`,
      compilerError: `index.ts(2,16): error TS18046: 'b' is of type 'unknown'.`,
      code: `class ChangeWatcher {
  private last: unknown;
  changes = 0;

  see(value: unknown): this {
    if (!Object.is(value, this.last)) {
      this.changes += 1;
      this.last = value;
    }
    return this;
  }

  describe(): string {
    return \`\${this.changes} changes, last \${String(this.last)}\`;
  }
}

console.log(new ChangeWatcher().see(1).see(1).see("on").see(null).describe());`,
      compilerResult: `No errors.`,
      output: `3 changes, last null`,
      note: `String(value) is safer than value + "" here, because it copes with symbols too. For objects without their own toString the result is only [object Object].`
    },
    {
      heading: `1.2 The order of tests for objects`,
      level: `intermediate`,
      paragraphs: [
        `Objects need more care. typeof null is "object", an array is an object as well, and a class instance too. The order of tests decides whether you treat them correctly: null first, then arrays, then other objects.`,
        `After typeof value === "object" and the test for null, the type is object, a type without known properties. With the operator in you can ask for a property, and since TypeScript 4.9 the compiler remembers the answer. The value of the property is unknown in its turn, so you go on testing one level further down.`
      ],
      analogy: `At customs they first ask whether there is a suitcase at all, then whether it is a suitcase or a cage, and only then do they open it.`,
      wrongCode: `function firstTag(input: unknown): string {
  if (typeof input === "object" && "tag" in input) {
    return String(input.tag);
  }
  return "none";
}`,
      compilerError: `index.ts(2,45): error TS18047: 'input' is possibly 'null'.`,
      code: `function outline(input: unknown): string {
  if (input === null) return "null";
  if (Array.isArray(input)) return \`list of \${input.length}\`;
  if (typeof input === "object") {
    if ("tag" in input && typeof input.tag === "string") {
      return \`object tagged \${input.tag}\`;
    }
    return \`object with \${Object.keys(input).length} keys\`;
  }
  return typeof input;
}

console.log(outline(null));
console.log(outline([3, 4]));
console.log(outline({ tag: "fragile", kg: 2 }));
console.log(outline({ kg: 2 }));
console.log(outline(true));`,
      compilerResult: `No errors.`,
      output: `null
list of 2
object tagged fragile
object with 1 keys
boolean`,
      note: `The wrong version forgot null, and the compiler noticed. With a parameter of type any it would have compiled and crashed at the first null.`
    }
  ]
};

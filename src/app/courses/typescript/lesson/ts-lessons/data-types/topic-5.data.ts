import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. The special types: unknown, any, never and void`,
  level: `intermediate`,
  paragraphs: [
    `Four types do not describe a kind of data. They describe the state of your knowledge. unknown means a value is there and you have not checked it yet. any means you asked the compiler to stop checking. never means that no value can exist here. void means that a function's result is of no interest.`,
    `You choose them rarely, and mostly in fixed places. unknown belongs at the edge of the program, where JSON and messages come in. void is the return type of functions that only do something. never appears by itself when all cases are used up. any is for migrations, with a plan to remove it.`,
    `A full treatment follows in the lesson on any, unknown, never and void. The point here is to recognise them on the map, so that you do not reach for any when you meant one of the others.`
  ],
  analogy: `A sealed box from a stranger is unknown. A box you wave through customs without looking is any. A box that cannot be built is never. An empty envelope that only confirms "I was here" is void.`,
  wrongCode: `function volumeOf(message: unknown): number {
  return message.volume;
}`,
  compilerError: `index.ts(2,10): error TS18046: 'message' is of type 'unknown'.`,
  code: `function volumeOf(message: unknown): number {
  if (typeof message === "object" && message !== null && "volume" in message) {
    return typeof message.volume === "number" ? message.volume : 0;
  }
  return 0;
}

function announce(level: number): void {
  console.log(\`volume is now \${level}\`);
}

announce(volumeOf(JSON.parse('{"volume":7}')));
announce(volumeOf("not a message"));`,
  compilerResult: `No errors.`,
  output: `volume is now 7
volume is now 0`,
  note: `JSON.parse returns any, not unknown. Give the result the type unknown yourself, or send it straight into a function that takes unknown, as here.`,
  mistakes: [
    `Writing any because the correct type is long. A partial type with the two properties you use is short and still checks something.`,
    `Annotating a callback parameter as Function. It accepts everything callable and tells you nothing about arguments.`
  ],
  edgeCases: [
    `any spreads. One any at the bottom of a call chain can switch off checks in files that contain no any at all.`
  ],
  subsections: [
    {
      heading: `5.1 object, {} and Object`,
      level: `advanced`,
      paragraphs: [
        `Three type names look the same and are not. object, in lowercase, stands for every value that is not a primitive. The empty braces {} mean "any value except null and undefined", which includes the number 5. Object with a capital letter behaves almost like {} and has no use in modern code.`,
        `None of them lets you read a specific property. If you know which properties you need, write them down. If you know nothing, unknown is the honest choice. That leaves object for the rare function that works on objects in general, such as a WeakMap key.`
      ],
      analogy: `"Bring a vehicle", "bring something" and "bring a Thing" are three invitations, and only the first one keeps people from arriving with a sandwich.`,
      wrongCode: `const registry = new WeakMap<object, string>();
registry.set({ id: 1 }, "first");
registry.set("second", "text is not an object");`,
      compilerError: `index.ts(3,14): error TS2345: Argument of type 'string' is not assignable to parameter of type 'object'.`,
      code: `const almostAnything: {} = 5;
const notPrimitive: object = ["harp", "viola"];

function countKeys(source: object): number {
  return Object.keys(source).length;
}

console.log(typeof almostAnything, Array.isArray(notPrimitive));
console.log(countKeys({ strings: 47, pedals: 7 }));
console.log(countKeys(["harp", "viola"]));`,
      compilerResult: `No errors.`,
      output: `number true
2
2`,
      note: `Using {} as "an empty object" is a common misreading. Nearly everything fits into it.`
    },
    {
      heading: `5.2 Top, bottom and the order between types`,
      level: `advanced`,
      paragraphs: [
        `Set thinking gives you a ladder. never is the empty set, so it fits into every other type. A literal fits into its primitive. Everything fits into unknown. Going up the ladder is always safe, going down needs a check.`,
        `You can ask the compiler where two types stand with a tiny conditional type: does A fit into B? Conditional types come much later in the course, so take the helper as a measuring instrument for now. any refuses to take a place on the ladder. It counts as fitting nearly everywhere in both directions, which is why it is dangerous.`
      ],
      analogy: `Every spaniel is a dog and every dog is a pet, so a sign "pets welcome" covers the spaniel. A sign "spaniels welcome" leaves the owner of the parrot outside.`,
      wrongCode: `type FitsInto<A, B> = [A] extends [B] ? true : false;

const generalIntoLiteral: FitsInto<string, "draft"> = true;`,
      compilerError: `index.ts(3,7): error TS2322: Type 'true' is not assignable to type 'false'.`,
      code: `type FitsInto<A, B> = [A] extends [B] ? true : false;

const literalIntoString: FitsInto<"draft", string> = true;
const stringIntoUnknown: FitsInto<string, unknown> = true;
const neverIntoNumber: FitsInto<never, number> = true;
const unknownIntoString: FitsInto<unknown, string> = false;

console.log("draft -> string:", literalIntoString);
console.log("string -> unknown:", stringIntoUnknown);
console.log("never -> number:", neverIntoNumber);
console.log("unknown -> string:", unknownIntoString);`,
      compilerResult: `No errors. The four constants compile only because each annotation resolves to the value next to it.`,
      output: `draft -> string: true
string -> unknown: true
never -> number: true
unknown -> string: false`,
      note: `Hover over FitsInto<...> in your editor with types you are unsure about. It is a quick way to settle a discussion.`
    }
  ]
};

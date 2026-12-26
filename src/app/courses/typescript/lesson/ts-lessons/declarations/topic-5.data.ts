import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Functions that never return and functions that assert`,
  level: `intermediate`,
  paragraphs: [
    `Some functions exist to stop things. A helper that always throws has no result, not even undefined, and its return type is never. The compiler uses this. After a call to such a function it treats the following code as unreachable, so a variable checked before the call stays narrowed after it.`,
    `An assertion function is a close relative. It returns normally if a condition holds and throws if it does not. The return type asserts value is string tells the compiler what is known afterwards. One line of checking, and the rest of the block has the better type.`,
    `Both only work if the compiler can see the full signature at the call without having to infer anything. A function declaration with a written return type always fulfils that.`
  ],
  analogy: `A bouncer who turns people away does not send them in with a note. Whoever is inside has, by definition, passed.`,
  wrongCode: `function fail(message: string) {
  throw new Error(message);
}

function platformOf(train: string | undefined): string {
  if (train === undefined) {
    fail("no train given");
  }
  return train.slice(0, 2);
}`,
  compilerError: `index.ts(9,10): error TS18048: 'train' is possibly 'undefined'.`,
  code: `function fail(message: string): never {
  throw new Error(message);
}

function platformOf(train: string | undefined): string {
  if (train === undefined) {
    fail("no train given");
  }
  return train.slice(0, 2);
}

console.log(platformOf("RE 14"));
try {
  platformOf(undefined);
} catch (error) {
  console.log(error instanceof Error ? error.message : "unknown problem");
}`,
  compilerResult: `No errors.`,
  output: `RE
no train given`,
  note: `The only difference between the two versions is the written never. A declaration that always throws is inferred as void, so you have to state it.`,
  mistakes: [
    `Writing never on a function that returns on some path. The compiler reports it, since the end of the function can be reached.`,
    `Building a program on assertion functions with no try/catch anywhere. Somebody has to turn the exception into a message.`
  ],
  edgeCases: [
    `Assertion functions run at runtime and cost what their check costs. Verifying a list of a million items on each call is not free.`
  ],
  subsections: [
    {
      heading: `5.1 Writing an assertion function`,
      level: `intermediate`,
      paragraphs: [
        `There are two forms. asserts value is Type narrows a value to a type. asserts condition takes any boolean expression and narrows according to it, exactly as an if would. The body throws when the check fails and simply ends otherwise.`,
        `The compiler trusts you with the body. It does not confirm that the check matches the claim, so an empty body would compile and lie.`
      ],
      analogy: `Before the climb, somebody tugs at each harness and says "good" or stops the group. From there on nobody asks again.`,
      wrongCode: `function assertText(value: unknown): void {
  if (typeof value !== "string") throw new TypeError("text expected");
}

const label: unknown = JSON.parse('"Fragile"');
assertText(label);
console.log(label.toUpperCase());`,
      compilerError: `index.ts(7,13): error TS18046: 'label' is of type 'unknown'.`,
      code: `function assertText(value: unknown): asserts value is string {
  if (typeof value !== "string") throw new TypeError("text expected");
}

function assertThat(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

const label: unknown = JSON.parse('"Fragile"');
assertText(label);
console.log(label.toUpperCase());

const sizes = new Map([["small", 20]]);
const small = sizes.get("small");
assertThat(small !== undefined, "size small is missing");
console.log(small + 5);`,
      compilerResult: `No errors.`,
      output: `FRAGILE
25`,
      note: `Use assertions for things that should never happen. For ordinary bad input from a user, return a result the caller can react to.`
    },
    {
      heading: `5.2 Why assertion helpers are declarations`,
      level: `advanced`,
      paragraphs: [
        `Rewrite the helper as an arrow function in a const and the call suddenly fails with TS2775. The rule says that each name in the call target must have an explicit type annotation. A declaration is explicit by nature. A const with an inferred type is not, even if the arrow itself spells out its return type.`,
        `You can satisfy the rule by annotating the variable with the entire function type. That is more typing for the same thing, so assertion and never helpers are a good reason to use the function keyword.`
      ],
      analogy: `The ticket inspector accepts a stamped ticket. "My friend inside has it and it is stamped" may be true, and it does not get you through the gate.`,
      wrongCode: `const assertPositive = (value: number | null): asserts value is number => {
  if (value === null || value <= 0) throw new RangeError("positive number expected");
};

const stock: number | null = JSON.parse("12");
assertPositive(stock);`,
      compilerError: `index.ts(6,1): error TS2775: Assertions require every name in the call target to be declared with an explicit type annotation.`,
      code: `type AssertPositive = (value: number | null) => asserts value is number;

const assertByType: AssertPositive = (value) => {
  if (value === null || value <= 0) throw new RangeError("positive number expected");
};

function assertPositive(value: number | null): asserts value is number {
  if (value === null || value <= 0) throw new RangeError("positive number expected");
}

const crates: number | null = JSON.parse("12");
assertPositive(crates);
console.log(crates * 6);

const pallets: number | null = JSON.parse("2");
assertByType(pallets);
console.log(pallets * 40);`,
      compilerResult: `No errors.`,
      output: `72
80`,
      note: `The message of TS2775 mentions the call target, not the arrow. If you meet it, look at how the function is defined, not at how you call it.`
    }
  ]
};

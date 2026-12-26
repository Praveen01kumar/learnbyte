import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. What is left at runtime`,
  level: `advanced`,
  paragraphs: [
    `Type parameters are erased along with every other type. The emitted function has no T, and there is no way to ask it what T was. This separates TypeScript from C#, where the type argument is available while the program runs.`,
    `Look at the emitted JavaScript below. The two calls with different type arguments go to the same function, and nothing in it hints that types were ever involved.`,
    `The consequence is a design rule. If behaviour has to differ by type, the difference must be visible in a value that exists when the program runs.`
  ],
  analogy: `A shopping list tells you what to buy, but at home nobody can ask the soup what was on the list. If you need to know later, keep the receipt.`,
  wrongCode: `function emptyOf<T>(): T[] | string {
  return T === Number ? [] : "";
}`,
  compilerError: `index.ts(2,10): error TS2693: 'T' only refers to a type, but is being used as a value here.`,
  code: `interface Slot<Value> {
  position: number;
  value: Value;
}

function place<Value>(position: number, value: Value): Slot<Value> {
  return { position, value };
}

const winner = place<string>(1, "Team Kestrel");
const score = place<number>(1, 88);

console.log(winner.value.length, score.value / 2);`,
  compilerResult: `No errors.`,
  emittedJs: `function place(position, value) {
    return { position, value };
}
const winner = place(1, "Team Kestrel");
const score = place(1, 88);
console.log(winner.value.length, score.value / 2);`,
  output: `12 44`,
  note: `The interface vanished, and so did <string> and <number>. What Node runs is a plain two-argument function.`,
  mistakes: [
    `Trying typeof T, value instanceof T or new T(). T is a type, those operators need values.`,
    `Expecting a UndoHistory<number> to reject a string that arrives through any. No check exists in the emitted code.`
  ],
  edgeCases: [
    `Deeply nested generic types slow down the checker, not your program. If the editor lags, name the intermediate types.`
  ],
  subsections: [
    {
      heading: `5.1 Carrying the type in a value`,
      level: `advanced`,
      paragraphs: [
        `Since T is gone, pass something that is not. A class works, because it exists at runtime and doubles as a type. So does a predicate function or a tag string. The type parameter is then inferred from that value, so the two cannot drift apart.`,
        `The helper below receives a class as an ordinary argument. The compiler reads T from it, and instanceof uses it when the code runs.`
      ],
      analogy: `A bouncer who has only heard "let in the band" is helpless. Give him a photo of the band and he can compare faces.`,
      wrongCode: `class Voucher {
  constructor(readonly amount: number) {}
}

function keepOnly<T>(values: unknown[]): T[] {
  return values.filter((value): value is T => value instanceof T);
}

keepOnly<Voucher>(["old receipt"]);`,
      compilerError: `index.ts(6,64): error TS2693: 'T' only refers to a type, but is being used as a value here.`,
      code: `class Voucher {
  constructor(readonly amount: number) {}
}

function keepOnly<T>(values: unknown[], kind: new (amount: number) => T): T[] {
  return values.filter((value): value is T => value instanceof kind);
}

const drawer = [new Voucher(20), "old receipt", new Voucher(5)];
const vouchers = keepOnly(drawer, Voucher);
console.log(vouchers.reduce((sum, voucher) => sum + voucher.amount, 0));`,
      compilerResult: `No errors.`,
      output: `25`,
      note: `new (amount: number) => T describes a constructor. It is the type of the class itself, not of an instance.`
    },
    {
      heading: `5.2 A type argument is a claim, not a check`,
      level: `advanced`,
      paragraphs: [
        `The most misleading generic is the one whose parameter appears only in the return type. loadSetting<number>(text) looks as if it makes sure of a number. It makes sure of nothing. The caller picks T, the body has no idea what was picked, and the value is whatever JSON.parse produced.`,
        `Repair it by letting T come from evidence. If a parameter is a function that tests for T, the claim and the test arrive together.`
      ],
      analogy: `Writing "gluten free" on the lid does not change the cake. A test strip does not change it either, but at least you know what you are serving.`,
      wrongCode: `function loadSetting<T>(raw: string): T {
  return JSON.parse(raw);
}

const retries = loadSetting<number>('"three"');
console.log(retries.toFixed(0));`,
      compilerError: `No compiler error. At runtime:
TypeError: retries.toFixed is not a function`,
      code: `function loadSetting<T>(raw: string, check: (value: unknown) => value is T, fallback: T): T {
  const value: unknown = JSON.parse(raw);
  return check(value) ? value : fallback;
}

const isNumber = (value: unknown): value is number => typeof value === "number";

console.log(loadSetting("5", isNumber, 3).toFixed(0));
console.log(loadSetting('"three"', isNumber, 3).toFixed(0));`,
      compilerResult: `No errors.`,
      output: `5
3`,
      note: `The wrong version compiles because JSON.parse returns any, which fits into every T. You will meet this pattern in HTTP clients too: get<User>(url) does not verify the user.`
    }
  ]
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Properties, stored results and generics`,
  level: `advanced`,
  paragraphs: [
    `Up to now the operand was a plain variable. You may also write typeof order.total === "string", and the checker narrows the reference order.total. It does not narrow order itself. If order is a union of two object types that differ in the type of total, you learn about the property and nothing about its siblings.`,
    `The reason is that only certain checks count as discriminating: comparison with a literal, with null or undefined, and truthiness. The result of typeof on a property is not on that list in TypeScript 5.0.`,
    `You have two ways out. Use a separate tag property that you compare with ===, or write a small predicate function that performs the typeof check and claims the whole object type.`
  ],
  analogy: `You find out that a flat has a gas stove. That tells you about the kitchen. Whether it is one of the old flats with a balcony or a new one without is a separate matter, unless somebody wrote it on the door.`,
  wrongCode: `interface FixedFee {
  amount: number;
  currency: string;
}
interface FreeText {
  amount: string;
  author: string;
}

function show(fee: FixedFee | FreeText): string {
  return typeof fee.amount === "number" ? fee.amount + fee.currency : fee.author;
}`,
  compilerError: `index.ts(11,60): error TS2339: Property 'currency' does not exist on type 'FixedFee | FreeText'.
  Property 'currency' does not exist on type 'FreeText'.
index.ts(11,75): error TS2339: Property 'author' does not exist on type 'FixedFee | FreeText'.
  Property 'author' does not exist on type 'FixedFee'.`,
  code: `interface FixedFee {
  amount: number;
  currency: string;
}
interface FreeText {
  amount: string;
  author: string;
}

function isFixed(fee: FixedFee | FreeText): fee is FixedFee {
  return typeof fee.amount === "number";
}

function show(fee: FixedFee | FreeText): string {
  return isFixed(fee) ? \`\${fee.amount} \${fee.currency}\` : \`\${fee.amount} (says \${fee.author})\`;
}

console.log(show({ amount: 30, currency: "CHF" }));
console.log(show({ amount: "pay what you like", author: "Mina" }));`,
  compilerResult: `No errors.`,
  output: `30 CHF
pay what you like (says Mina)`,
  note: `If you control the types, add a tag. If they come from an API, a predicate like isFixed keeps the odd check in one place.`,
  mistakes: [
    `Expecting the parent object to narrow after testing the kind of one property.`,
    `Narrowing a property, then calling a function that replaces it. The checker keeps the narrowed type, right or wrong.`
  ],
  edgeCases: [
    `Destructure the property into a const when you use it more than twice. The narrowed const also survives inside callbacks.`
  ],
  subsections: [
    {
      heading: `5.1 Saving the typeof result first`,
      level: `intermediate`,
      paragraphs: [
        `It seems reasonable to write const kind = typeof value and test kind afterwards. That does not narrow value. TypeScript 4.4 learned to follow a stored condition, a boolean such as const isText = typeof value === "string", but not a stored typeof string.`,
        `So name the condition, not the kind. A name like isText also reads better in the if.`
      ],
      analogy: `Noting "blood type tested" in a file does not help the surgeon. Noting "is type A" does. The useful record is the conclusion, not the fact that a measurement took place.`,
      wrongCode: `function initials(author: string | string[]): string {
  const kind = typeof author;
  if (kind === "string") {
    return author.slice(0, 1);
  }
  return author.map((name) => name[0]).join("");
}`,
      compilerError: `index.ts(4,5): error TS2322: Type 'string | string[]' is not assignable to type 'string'.
  Type 'string[]' is not assignable to type 'string'.
index.ts(6,17): error TS2339: Property 'map' does not exist on type 'string | string[]'.
  Property 'map' does not exist on type 'string'.
index.ts(6,22): error TS7006: Parameter 'name' implicitly has an 'any' type.`,
      code: `function initials(author: string | string[]): string {
  const isSingle = typeof author === "string";
  if (isSingle) {
    return author.slice(0, 1);
  }
  return author.map((name) => name.slice(0, 1)).join("");
}

console.log(initials("Ursula"));
console.log(initials(["Terry", "Neil"]));`,
      compilerResult: `No errors.`,
      output: `U
TN`,
      note: `The stored form only works when author is a const, a readonly property or a parameter you never reassign.`
    },
    {
      heading: `5.2 Narrowing a generic parameter`,
      level: `advanced`,
      paragraphs: [
        `Inside a generic function a check on a value of type T gives you an intersection: T & string in the true branch. That is enough to call string methods. The declared return type T, however, is not narrowed, because T was chosen by the caller and one value cannot pin it down.`,
        `That is why returning a freshly built string where T is expected fails, even in the branch where the value is a string. T could be the literal type "low", and your upper-cased copy is not "low".`
      ],
      analogy: `A guest asks for "their usual". You see that it is a hot drink. You may warm the cup, but you may not serve any other hot drink and call it their usual.`,
      wrongCode: `function normalise<T extends string | number>(value: T): T {
  if (typeof value === "string") {
    return value.trim();
  }
  return value;
}`,
      compilerError: `index.ts(3,5): error TS2322: Type 'string' is not assignable to type 'T'.
  'string' is assignable to the constraint of type 'T', but 'T' could be instantiated with a different subtype of constraint 'string | number'.`,
      code: `function normalise(value: string): string;
function normalise(value: number): number;
function normalise(value: string | number): string | number {
  return typeof value === "string" ? value.trim().toLowerCase() : Math.round(value);
}

function byteCount<T extends string | number[]>(payload: T): number {
  return typeof payload === "string" ? payload.length * 2 : payload.length * 8;
}

console.log(normalise("  Fjord "), normalise(7.6));
console.log(byteCount("abcd"), byteCount([1, 2, 3]));`,
      compilerResult: `No errors.`,
      output: `fjord 8
8 24`,
      note: `Overloads express "string in, string out" without generics. Use a type parameter when the caller needs their exact type back, and return the original value in that case.`
    }
  ]
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Typos that Exclude ignores`,
  level: `advanced`,
  paragraphs: [
    `Nothing links the second argument to the first. Exclude<Channel, "sms"> is legal when the union has no "sms" member, and it returns the union unchanged. You asked for a restriction and got none, with no message.`,
    `This hits you in two moments. One is the typo on the day of writing, which a test may reveal. The other is the rename a year later: "sms" becomes "text", the union changes, and all the places that excluded the old name now let the new one through. No test was written for that.`,
    `The library is lenient on purpose. Generic code often subtracts one union from another without knowing whether they overlap. In application code with literal names you can afford to be stricter.`
  ],
  analogy: `You ask the hotel to block calls from a certain number and transpose two digits. The receptionist writes it down politely. The calls keep coming, and the note in the book looks perfectly fine.`,
  wrongCode: `type Channel = "email" | "push" | "text";
type QuietChannel = Exclude<Channel, "sms">;

const atNight: QuietChannel[] = ["email", "text"];
console.log(\`sending at 3 am via \${atNight.join(" and ")}\`);`,
  compilerError: `No compiler error. At runtime:
sending at 3 am via email and text`,
  code: `type StrictExclude<T, U extends T> = Exclude<T, U>;

type Channel = "email" | "push" | "text";
type QuietChannel = StrictExclude<Channel, "text" | "push">;

const atNight: QuietChannel[] = ["email"];
console.log(\`sending at 3 am via \${atNight.join(" and ")}\`);`,
  compilerResult: `No errors.`,
  output: `sending at 3 am via email`,
  note: `StrictExclude adds one constraint and changes nothing else. A name that is not in the union becomes an error where you wrote it.`,
  mistakes: [
    `Assuming that a compiler which finds typos in property names will find them here too.`,
    `Renaming a member of a union with search and replace in one file only. The leftover string elsewhere is still valid code.`
  ],
  edgeCases: [
    `Editors rename string literals in unions through the rename command when the literal is linked by its type. Literals in the second argument of Exclude have no such link, so check them by hand.`
  ],
  subsections: [
    {
      heading: `6.1 A strict version in action`,
      level: `advanced`,
      paragraphs: [
        `Compare both versions on the same mistake. The plain one produces a type that looks right in the code and is wrong. The strict one stops you, and its message names both your spelling and the union it was checked against.`,
        `For object patterns the constraint is too demanding, because { phase: "lost" } lacks fields the variant has and is therefore not a subtype of the union. Constrain the tag instead and build the pattern inside the helper.`
      ],
      analogy: `One form has a free text line for "days you cannot work". The other shows the seven days with boxes to tick. Nobody has ever ticked "Wendesday".`,
      wrongCode: `type StrictExclude<T, U extends T> = Exclude<T, U>;

type Metal = "copper" | "silver" | "zinc";

type Lenient = Exclude<Metal, "cooper">;
type Strict = StrictExclude<Metal, "cooper">;`,
      compilerError: `index.ts(6,36): error TS2344: Type '"cooper"' does not satisfy the constraint 'Metal'.`,
      code: `type Payment =
  | { method: "card"; lastDigits: string }
  | { method: "cash" }
  | { method: "voucher"; code: string };

type PaymentWithout<M extends Payment["method"]> = Exclude<Payment, { method: M }>;

function refund(payment: PaymentWithout<"voucher">): string {
  return payment.method === "card" ? \`to card \${payment.lastDigits}\` : "from the till";
}

console.log(refund({ method: "card", lastDigits: "0042" }));
console.log(refund({ method: "cash" }));`,
      compilerResult: `No errors.`,
      output: `to card 0042
from the till`,
      note: `Keep StrictExclude in a shared types file and use it by default. Fall back to the built-in inside generic helpers where the overlap is unknown.`
    },
    {
      heading: `6.2 You cannot subtract from string`,
      level: `advanced`,
      paragraphs: [
        `"Any string except admin" sounds like Exclude<string, "admin">. The result is string. There is one member, it is not assignable to the literal, so it stays. TypeScript has no type for "all strings but this one".`,
        `A generic parameter can come close for literals written directly in the code: if the argument turns out to be the forbidden literal, its type becomes never. For values that arrive at runtime you need an actual check, and a brand records that it took place.`
      ],
      analogy: `A bakery can take the poppy seed roll off the shelf. It cannot take "poppy seed" out of the idea of bread.`,
      wrongCode: `type FreeName = Exclude<string, "admin">;
const sneaky: FreeName = "admin";

function register<N extends string>(name: N extends "admin" ? never : N): string {
  return \`welcome \${name}\`;
}
register("admin");`,
      compilerError: `index.ts(7,10): error TS2345: Argument of type 'string' is not assignable to parameter of type 'never'.`,
      code: `type Username = string & { readonly checked: "username" };

const reserved: readonly string[] = ["admin", "root"];

function toUsername(input: string): Username {
  if (reserved.includes(input.toLowerCase())) {
    throw new Error(\`"\${input}" is reserved\`);
  }
  return input as Username;
}

const greet = (name: Username): string => \`welcome \${name}\`;

console.log(greet(toUsername("solveig")));
try {
  greet(toUsername("Admin"));
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `welcome solveig
"Admin" is reserved`,
      note: `In the wrong example only the last call is an error. The line with FreeName compiles, since FreeName is nothing but string.`
    },
    {
      heading: `6.3 Testing the result of a type`,
      level: `advanced`,
      paragraphs: [
        `A type that is silently wrong deserves a test. You can write one without any tooling: a helper that compares two types and an alias that accepts only true. If the remaining members ever differ from what you expect, the file stops compiling.`,
        `The comparison uses brackets on both sides to avoid distribution, the technique from the second topic.`
      ],
      analogy: `Before a concert somebody counts the chairs on the stage. Nothing interesting happens on most evenings. On the one evening with a chair too many, you hear about it before the curtain goes up.`,
      wrongCode: `type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Expect<T extends true> = T;

type Lift = "chair" | "gondola" | "drag" | "supply";
type GuestLift = Exclude<Lift, "suply">;

type Check = Expect<Same<GuestLift, "chair" | "gondola" | "drag">>;`,
      compilerError: `index.ts(7,21): error TS2344: Type 'false' does not satisfy the constraint 'true'.`,
      code: `type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Expect<T extends true> = T;

type Lift = "chair" | "gondola" | "drag" | "supply";
type GuestLift = Exclude<Lift, "supply">;

type Check = Expect<Same<GuestLift, "chair" | "gondola" | "drag">>;

const checked: Check = true;
const capacity: Record<GuestLift, number> = { chair: 4, gondola: 8, drag: 2 };
console.log(checked, capacity.gondola);`,
      compilerResult: `No errors.`,
      output: `true 8`,
      note: `Such checks cost nothing at runtime. Reserve them for the few types where an unexpected member would hurt.`
    }
  ]
};

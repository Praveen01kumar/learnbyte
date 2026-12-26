import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between any and unknown, and when would you pick each?`,
    answer: `Both can hold any value, but any also lets you do anything with it, because the checker stops looking, while unknown allows nothing until you narrow it with typeof, instanceof, in, equality or a type guard. unknown is assignable only to unknown and any, and any is assignable to nearly everything. You pick unknown for data from outside your program, such as parsed JSON or a caught error. You pick any rarely and on purpose, for migrations, test doubles or truly dynamic code, and you label it.`
  },
  {
    question: `Why does a variable of type () => void accept a function that returns a number, and what stops you from using the result?`,
    answer: `Assignability of function types is based on substitutability. If the holder of a () => void value will never use the result, a function that happens to return a number cannot break it, so the compiler allows it. The result is typed void, which cannot be assigned to other types or tested for truthiness (TS1345), so you cannot rely on it either. A function declaration with an explicit : void annotation is stricter and may not return a value at all. That is why forEach callbacks can return values.`,
    code: `type Listener = () => void;
const listener: Listener = () => 42; // allowed: the 42 is simply unreachable through the type
const outcome: void = listener();`
  },
  {
    question: `How do you make a switch over a union fail to compile when a new member is added?`,
    answer: `Give the switch a default branch that assigns or passes the remaining value to something of type never, usually a helper called assertNever(value: never): never. After every member is handled, the leftover type is never and the call compiles. When a member is added without a case, the leftover is that member, and the call fails with TS2345 because it is not assignable to never. The throw inside the helper also protects you at run time when data from outside contains an unexpected kind.`,
    code: `type Refund = { kind: "full"; cents: number } | { kind: "partial"; cents: number; percent: number };

function refundCents(refund: Refund): number {
  switch (refund.kind) {
    case "full": return refund.cents;
    case "partial": return Math.round(refund.cents * refund.percent / 100);
    default: {
      const unreachable: never = refund; // adding a variant makes this line fail to compile
      return unreachable;
    }
  }
}`
  },
  {
    question: `What is the difference between never and void for a function, and why do T | never and T & never behave differently?`,
    answer: `A void function returns normally and gives back undefined, so code after the call is reachable. A never function does not return, because it throws or loops forever, so the compiler treats code after the call as unreachable and narrows accordingly. never is the empty set of values. A union with the empty set adds nothing, so T | never is T. An intersection keeps only values in every member, and nothing is in the empty set, so T & never is never.`
  }
];

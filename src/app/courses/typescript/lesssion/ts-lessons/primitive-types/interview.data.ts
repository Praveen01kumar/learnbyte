import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between string and String in TypeScript, and which should you use?`,
    answer: `Lowercase string is the primitive type that describes ordinary text values. Capital String is the interface that describes the wrapper object and the methods living on String.prototype. A primitive string is assignable to String, because the engine can box it, but a String object is not assignable to string, so passing one to a function that expects string fails with TS2345 and an explicit hint to prefer the primitive. You should use lowercase string, number, boolean, bigint and symbol in annotations, and never create wrapper objects with new String or new Boolean, because they are objects and therefore always truthy and compared by identity.`
  },
  {
    question: `Why does 0.1 + 0.2 not equal 0.3, and how would you handle money in a TypeScript program?`,
    answer: `number is an IEEE-754 double, and neither 0.1 nor 0.2 has an exact binary representation, so the sum is the nearest double to a value slightly above 0.3, printed as 0.30000000000000004. TypeScript has no separate decimal or integer type, so the compiler cannot warn you. The practical approach is to store money as an integer number of the smallest unit, such as cents, do all arithmetic on those integers, check them with Number.isSafeInteger, and convert to a decimal string only at the edge with Intl.NumberFormat. For very large totals, use bigint, and serialize it as a string.`
  },
  {
    question: `What do strictNullChecks, the nullish coalescing operator and optional chaining each do, and how does ?? differ from ||?`,
    answer: `With strictNullChecks on, null and undefined are separate types that no other type contains, so a value that may be missing must be typed T | null or T | undefined, and the compiler narrows it after checks. The optional chaining operator ?. short-circuits to undefined when its left side is null or undefined. The operator ?? supplies a default only for those two values, while || replaces every falsy value, including 0, an empty string and false. That is why fineCents || 5000 charges a customer who owes zero, and fineCents ?? 5000 does not.`
  },
  {
    question: `How do branded types work, and do they exist at runtime?`,
    answer: `A brand is an intersection of a primitive with an object type that has a phantom property, such as string & { readonly __brand: "AccountId" }. Because the phantom property exists only in the type system, a plain string is not assignable to the branded type, and two brands with different names are not assignable to each other, which stops you from swapping an account id and a ticket code. At runtime nothing exists: the emitted JavaScript holds ordinary strings. So you must validate input in a constructor or parse function and apply the single cast there, never trust a cast on data from JSON or a form.`
  },
  {
    question: `When would you pick bigint over number, and what goes wrong with it?`,
    answer: `Pick bigint for whole numbers that can exceed Number.MAX_SAFE_INTEGER, which is 9007199254740991, such as ids from a distributed counter or exact large totals in the smallest currency unit. It needs a compile target of ES2020 or later for literals, it never mixes with number in arithmetic without an explicit conversion (TS2365), and JSON.stringify throws a TypeError on it, so you send it as a string and rebuild it with BigInt. It is also slower than number, so do not use it for ordinary counts.`
  }
];

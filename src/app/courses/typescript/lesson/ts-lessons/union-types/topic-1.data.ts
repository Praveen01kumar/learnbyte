import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Declaring a union`,
  level: `beginner`,
  paragraphs: [
    `A union type lists alternatives: string | number means that the value is a string or a number at any given moment. It is not a new kind of value that is a bit of both. The variable can hold a string now and a number later, and each time it is precisely one of them.`,
    `You can use a union wherever a type is allowed: for variables, parameters, return types, properties and type arguments. Assigning is easy. The compiler checks if the new value fits one of the members, and one is enough.`,
    `Reading is restricted to what is safe for all members. The checker looks for the property on each of them and rejects the access when a single one lacks it. For string | number that leaves toString, valueOf and toLocaleString, which is hardly ever what you were after, so you narrow first.`
  ],
  analogy: `The hook in the hall may hold the car key or the bike key. You may take "a key" from it without looking. Before you drive off you had better look at which one it is.`,
  wrongCode: `function lockerLabel(locker: string | number): string {
  return "Locker " + locker.toUpperCase();
}`,
  compilerError: `index.ts(2,29): error TS2339: Property 'toUpperCase' does not exist on type 'string | number'.
  Property 'toUpperCase' does not exist on type 'number'.`,
  code: `function lockerLabel(locker: string | number): string {
  const text = typeof locker === "number" ? String(locker).padStart(3, "0") : locker.toUpperCase();
  return "Locker " + text;
}

let assigned: string | number = 7;
console.log(lockerLabel(assigned));
assigned = "b12";
console.log(lockerLabel(assigned));`,
  compilerResult: `No errors.`,
  output: `Locker 007
Locker B12`,
  note: `The second line of the error names the member that caused the trouble. With long unions that line saves you from guessing.`,
  mistakes: [
    `Writing String | Number with capital letters. Those are the wrapper object types, and you want the primitives.`,
    `Declaring a union for a variable that in fact only ever receives one type. Inference would have been more precise.`
  ],
  edgeCases: [
    `A union of one member is that member, and duplicates are removed: string | string is just string.`
  ],
  subsections: [
    {
      heading: `1.1 Arrays and parentheses`,
      level: `beginner`,
      paragraphs: [
        `Two types look alike and mean different things. (string | number)[] is one array in which every element may be either. string[] | number[] is an array of strings or an array of numbers, never mixed.`,
        `The square brackets bind more tightly than the bar. Without parentheses, string | number[] is a string or an array of numbers. That is a legitimate type for "one word or a list of figures", but rarely what people meant.`
      ],
      analogy: `A mixed bag of apples and pears is one thing. A crate that contains only apples or only pears is another. If your machine can peel just one kind per run, the difference decides whether it jams.`,
      wrongCode: `const singleKind: string[] | number[] = [12, "spare", 40];`,
      compilerError: `index.ts(1,7): error TS2322: Type '(string | number)[]' is not assignable to type 'string[] | number[]'.
  Type '(string | number)[]' is not assignable to type 'string[]'.
    Type 'string | number' is not assignable to type 'string'.
      Type 'number' is not assignable to type 'string'.`,
      code: `const mixed: (string | number)[] = [12, "spare", 40];

function total(weights: string[] | number[]): number {
  let sum = 0;
  for (const weight of weights) {
    sum += Number(weight);
  }
  return sum;
}

console.log(mixed.length, mixed.filter((entry) => typeof entry === "number").length);
console.log(total([12, 40]), total(["2.5", "3"]));`,
      compilerResult: `No errors.`,
      output: `3 2
52 5.5`,
      note: `for...of works on both forms. Some array methods, among them filter and reduce, cannot be called on string[] | number[] in TypeScript 5.0, and a loop or the mixed form gets you out of trouble.`
    },
    {
      heading: `1.2 Unions you never wrote`,
      level: `beginner`,
      paragraphs: [
        `The compiler creates unions by itself. An array literal with a number and a string gets the element type string | number. A function with two return statements gets the union of both. A conditional expression does the same.`,
        `That is helpful until the union grows by accident. A forgotten return adds undefined, and the caller, who only wanted a number, has to deal with it. An explicit return type turns the accident into an error at the place where it happened.`
      ],
      analogy: `Your shopping bag has no label, yet anybody who looks into it can say "bread and milk". If there is suddenly also a screwdriver in it, you want to know who put it there.`,
      wrongCode: `function fee(age: number): number {
  if (age < 6) {
    return "free";
  }
  return age < 18 ? 4 : 9;
}`,
      compilerError: `index.ts(3,5): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `function fee(age: number) {
  if (age < 6) {
    return "free";
  }
  return age < 18 ? 4 : 9;
}

const fees = [3, 12, 40].map(fee);
const paid = fees.filter((entry): entry is 4 | 9 => entry !== "free");

console.log(fees);
console.log(paid.reduce((sum: number, entry) => sum + entry, 0));`,
      compilerResult: `No errors. The return type of fee is inferred as "free" | 4 | 9.`,
      output: `[ 'free', 4, 9 ]
13`,
      note: `Hover over the function name to see the inferred union. If it surprises you, write the return type down.`
    }
  ]
};

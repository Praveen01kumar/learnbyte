import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Transforming and selecting`,
  level: `beginner`,
  paragraphs: [
    `map calls your function once for each element and collects the results in a new array of equal length. filter calls it and keeps the elements for which the answer was truthy. Neither changes the array you started with.`,
    `The declaration of map is a small lesson in generics: map<U>(callback: (value: T, index: number, array: T[]) => U): U[]. T comes from the array, U from whatever your callback returns. You write neither. Return a number and you hold number[], return an object and you hold an array of that object type.`,
    `filter comes in two versions. The ordinary one returns T[]. The other accepts a type predicate and returns an array of the narrower type. Which one applies depends on your callback, and that explains the puzzle from the introduction.`
  ],
  analogy: `At a sorting table, one helper puts a price sticker on each jar, and another takes out the broken ones. After the first there are as many jars as before. After the second there may be fewer, but they are still jars.`,
  wrongCode: `const orders = [{ item: "honey", jars: 3 }, { item: "jam", jars: 1 }];
const jarCounts: string[] = orders.map((order) => order.jars);`,
  compilerError: `index.ts(2,7): error TS2322: Type 'number[]' is not assignable to type 'string[]'.
  Type 'number' is not assignable to type 'string'.`,
  code: `const orders = [
  { item: "honey", jars: 3 },
  { item: "jam", jars: 1 },
  { item: "chutney", jars: 6 },
];

const jarCounts: number[] = orders.map((order) => order.jars);
const large = orders.filter((order) => order.jars >= 3);

console.log(jarCounts.join(" "));
console.log(large.map((order) => order.item).join(", "));
console.log(orders.length);`,
  compilerResult: `No errors.`,
  output: `3 1 6
honey, chutney
3`,
  note: `Hover over the variable that receives the result. If the type is not what you expect, the callback returns something else than you think.`,
  mistakes: [
    `Writing braces in an arrow function and forgetting return. The callback then returns undefined, and map gives you void[].`,
    `Using map only for its side effects and ignoring the new array. A for...of loop or forEach states the intention.`
  ],
  edgeCases: [
    `Holes in sparse arrays are skipped by filter and kept as holes by map. Avoid creating them in the first place.`
  ],
  subsections: [
    {
      heading: `1.1 Copying objects inside map`,
      level: `beginner`,
      paragraphs: [
        `map creates a new array, not new elements. If your callback changes the object it receives and returns it, both arrays contain the same changed objects. Create a new object with spread and overwrite what should differ.`,
        `Declaring the parameter as readonly objects makes the compiler watch over this. An assignment to a property is then TS2540.`
      ],
      analogy: `You photocopy the class list and write a grade on the copy. Had you written it on the original and copied afterwards, the clean list would be gone.`,
      wrongCode: `interface Crop {
  readonly name: string;
  readonly kilos: number;
}

const harvest: Crop[] = [{ name: "beets", kilos: 40 }];
const dried = harvest.map((crop) => {
  crop.kilos = crop.kilos * 0.2;
  return crop;
});`,
      compilerError: `index.ts(8,8): error TS2540: Cannot assign to 'kilos' because it is a read-only property.`,
      code: `interface Crop {
  readonly name: string;
  readonly kilos: number;
}

const harvest: Crop[] = [{ name: "beets", kilos: 40 }, { name: "peas", kilos: 15 }];
const dried = harvest.map((crop) => ({ ...crop, kilos: crop.kilos * 0.2 }));

console.log(harvest.map((crop) => crop.kilos).join(" "));
console.log(dried.map((crop) => crop.kilos).join(" "));`,
      compilerResult: `No errors.`,
      output: `40 15
8 3`,
      note: `Note the parentheses around the object literal. Without them the braces would be read as the body of the function.`
    },
    {
      heading: `1.2 Filtering with a type predicate`,
      level: `intermediate`,
      paragraphs: [
        `In TypeScript 5.0 a filter for undefined does not change the element type. The callback returns a boolean, and a boolean says nothing about types. Give the callback a return type of the form value is number, and filter chooses its second version.`,
        `filter(Boolean) has the same limitation and additionally throws out 0 and the empty string. From TypeScript 5.5 on, simple predicates are inferred. That is course knowledge only and not usable in this site's code.`
      ],
      analogy: `A bouncer who turns people away without a word leaves you guessing who is inside. One who stamps each hand "over 18" lets the bar rely on it.`,
      wrongCode: `const weights: Array<number | undefined> = [2.5, undefined, 0, 4];
const known: number[] = weights.filter((weight) => weight !== undefined);`,
      compilerError: `index.ts(2,7): error TS2322: Type '(number | undefined)[]' is not assignable to type 'number[]'.
  Type 'number | undefined' is not assignable to type 'number'.
    Type 'undefined' is not assignable to type 'number'.`,
      code: `const weights: Array<number | undefined> = [2.5, undefined, 0, 4];

function isDefined<T>(value: T | undefined): value is T {
  return value !== undefined;
}

const known: number[] = weights.filter(isDefined);
console.log(known.reduce((sum, weight) => sum + weight, 0), known.length);
console.log(weights.filter(Boolean).length);`,
      compilerResult: `No errors.`,
      output: `6.5 3
2`,
      note: `The compiler believes the predicate without checking its body. Keep such functions to one line, and give them a test.`
    }
  ]
};

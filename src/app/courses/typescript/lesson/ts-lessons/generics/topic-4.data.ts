import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Working with a T from the inside`,
  level: `intermediate`,
  paragraphs: [
    `Writing a generic feels different from calling one. The caller knows what T is. You, inside the body, do not, and the compiler holds you to that. It checks the body once, for all possible types, instead of once per use.`,
    `So you can only do things that are legal for every type a caller might pick. Store the value, put it in an array, hand it to a callback that accepts T, return it. Reading a property or doing arithmetic is refused, because somewhere there could be a caller whose type does not allow it.`,
    `Programmers coming from C++ templates expect the opposite, where the body is checked for each concrete type. In TypeScript an error in a generic body appears at the declaration, even if nobody has called it yet.`
  ],
  analogy: `A furniture mover handles sealed boxes. He can lift them, stack them and deliver them. He cannot water what is inside, because he was never told there is a plant.`,
  wrongCode: `function sumOf<T>(values: T[]): number {
  return values.reduce((sum, value) => sum + value, 0);
}`,
  compilerError: `index.ts(2,40): error TS2365: Operator '+' cannot be applied to types 'number' and 'T'.`,
  code: `function sumOf<T>(values: T[], amountOf: (value: T) => number): number {
  return values.reduce((sum, value) => sum + amountOf(value), 0);
}

const pledges = [{ donor: "Ada", euros: 40 }, { donor: "Bo", euros: 15 }];
const words = ["tide", "harbour"];

console.log(sumOf(pledges, (pledge) => pledge.euros));
console.log(sumOf(words, (word) => word.length));`,
  compilerResult: `No errors.`,
  output: `55
11`,
  note: `Passing a callback is often the simplest way out. The function stays ignorant of the type, and the caller, who knows it, supplies the missing step.`,
  mistakes: [
    `Casting the value to a concrete type inside the body to silence the error. It works for the type you tested with and breaks for the next one.`,
    `Assuming a body is fine because the call you tried works. The checker reports the body on its own, whatever the calls look like.`
  ],
  edgeCases: [
    `An unconstrained T may also be null or undefined, so even value.toString() is rejected under strict.`
  ],
  subsections: [
    {
      heading: `4.1 Operations that are always allowed`,
      level: `intermediate`,
      paragraphs: [
        `More is possible with a bare T than people expect. Comparing two values of the same type with === is fine. So are typeof checks, placing values in arrays, maps and sets, spreading an array of T, and passing T along to other generics.`,
        `Whole families of helpers need nothing else. Rotating a list, removing neighbours that repeat, splitting it in chunks: none of these looks inside the elements.`
      ],
      analogy: `A card dealer can shuffle, cut and count a deck printed in a language he cannot read.`,
      wrongCode: `function rotate<T>(list: T[], steps: number): T[] {
  const cut = steps % list.length;
  return [...list.slice(cut), list.slice(0, cut)];
}`,
      compilerError: `index.ts(3,11): error TS2322: Type 'T | T[]' is not assignable to type 'T'.
  'T' could be instantiated with an arbitrary type which could be unrelated to 'T | T[]'.
index.ts(3,31): error TS2322: Type 'T[]' is not assignable to type 'T'.
  'T' could be instantiated with an arbitrary type which could be unrelated to 'T[]'.`,
      code: `function rotate<T>(list: T[], steps: number): T[] {
  if (list.length === 0) return [];
  const cut = steps % list.length;
  return [...list.slice(cut), ...list.slice(0, cut)];
}

const cleaningRota = ["Mina", "Oskar", "Pia"];
console.log(rotate(cleaningRota, 1).join(" > "));
console.log(rotate([10, 20, 30, 40], 6));`,
      compilerResult: `No errors.`,
      output: `Oskar > Pia > Mina
[ 30, 40, 10, 20 ]`,
      note: `The wrong version forgot the second spread and would have put an array inside the list. The compiler knows nothing about T, yet it can tell a T from a T[].`
    },
    {
      heading: `4.2 Asking for a little more`,
      level: `intermediate`,
      paragraphs: [
        `When the code needs something from the value itself, you state a condition with extends. T extends { grams: number } reads as: any type, provided it has a numeric grams. Inside, grams becomes readable. Outside, unsuitable values are turned away.`,
        `The caller still gets the complete original type back, and that is what separates this from simply typing the parameter as { grams: number }. The lesson on generic constraints covers the details, including keys, functions and the errors you will meet.`
      ],
      analogy: `A swimming club admits anybody who can swim fifty metres. That is the only thing the coach relies on during training. Members remain dentists and drummers, and go home as such.`,
      wrongCode: `function heavier<T>(first: T, second: T): T {
  return first.grams >= second.grams ? first : second;
}`,
      compilerError: `index.ts(2,16): error TS2339: Property 'grams' does not exist on type 'T'.
index.ts(2,32): error TS2339: Property 'grams' does not exist on type 'T'.`,
      code: `function heavier<T extends { grams: number }>(first: T, second: T): T {
  return first.grams >= second.grams ? first : second;
}

const melon = { grams: 1450, variety: "Piel de sapo", ripe: true };
const pumpkin = { grams: 3100, variety: "Hokkaido", ripe: false };

const pick = heavier(melon, pumpkin);
console.log(pick.variety, pick.ripe ? "eat now" : "let it rest");`,
      compilerResult: `No errors. pick keeps variety and ripe, although the condition only mentions grams.`,
      output: `Hokkaido let it rest`,
      note: `Ask for as little as the body needs. Each additional property in the condition is a caller you turn away.`
    }
  ]
};

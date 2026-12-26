import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. The four method families`,
  level: `intermediate`,
  paragraphs: [
    `Built-in methods fall into families with their own habits. Number methods format: toFixed, toPrecision, toString. String methods inspect and return new strings. Array methods are split between those that return something new and those that rewrite the array in place. Object has nearly no useful instance methods, and its tools are static functions such as Object.keys(value).`,
    `Knowing the family tells you what to expect. With strings and numbers you never have to worry about side effects. With arrays you always should. With plain objects, do not look for a method behind the dot, look for a static function that takes the object as an argument.`,
    `The types give hints. A return type of this or T[] on something like sort does not say "new array". Unfortunately the declaration cannot express "changes the receiver", so this knowledge has to live in your head or in a readonly type.`
  ],
  analogy: `In a workshop, some tools measure and some cut. Both lie on the same bench. Before you pick one up, it is worth knowing which kind you are holding.`,
  code: `const playlist = ["Signal", "Low Tide", "Anchor"];
const seconds = 214.6;
const show = { title: "Night Shift", hour: 22 };

console.log("number:", seconds.toFixed(0));
console.log("string:", show.title.replace("Night", "Late"), "/", show.title);
console.log("array: ", playlist.concat("Outro").length, playlist.length);
console.log("object:", Object.keys(show).join(","));`,
  compilerResult: `No errors.`,
  output: `number: 215
string: Late Shift / Night Shift
array:  4 3
object: title,hour`,
  note: `After replace the original title is still intact, and after concat the playlist still has three entries. Now compare that with sort in the next example.`,
  mistakes: [
    `Writing show.keys() for a plain object. Only Map, Set and arrays have such a method.`,
    `Assuming a method is pure because it returns something. sort, reverse, splice and fill return a value and also change the array.`
  ],
  edgeCases: [
    `Object.keys returns string[], not a list of the known keys. An object may have more properties at runtime than its type says.`
  ],
  subsections: [
    {
      heading: `3.1 Methods that change the receiver`,
      level: `intermediate`,
      paragraphs: [
        `sort returns an array, which makes it look like map or filter. It is the same array you started with. Two variables that seem to hold an original and a sorted copy hold the same thing.`,
        `Declaring the parameter as readonly string[] turns this into a compile error, because ReadonlyArray has no sort, push or splice. The function then has to copy first, and it says so to its callers.`
      ],
      analogy: `You lend your card index to a colleague who wants it by date. She does not copy the cards. She rearranges yours.`,
      wrongCode: `function chartOrder(titles: readonly string[]): string[] {
  return titles.sort();
}`,
      compilerError: `index.ts(2,17): error TS2339: Property 'sort' does not exist on type 'readonly string[]'.`,
      code: `function chartOrder(titles: readonly string[]): string[] {
  return [...titles].sort();
}

const requested = ["Signal", "Anchor", "Low Tide"];
const mutated = requested.slice();
const sameArray = mutated.sort();

console.log(chartOrder(requested).join(", "));
console.log(requested.join(", "));
console.log(sameArray === mutated);`,
      compilerResult: `No errors.`,
      output: `Anchor, Low Tide, Signal
Signal, Anchor, Low Tide
true`,
      note: `ES2023 brought toSorted, toReversed and toSpliced, which return copies. Their typings arrived with TypeScript 5.2, so treat them as course knowledge only for this site.`
    },
    {
      heading: `3.2 How a method says "not found"`,
      level: `intermediate`,
      paragraphs: [
        `Three conventions exist side by side. indexOf and findIndex answer -1. find, at, pop and Map.get answer undefined. match and exec answer null. The type shows the last two clearly, since undefined and null are part of the union. The first is just a number, and the compiler cannot help you.`,
        `A test such as if (list.indexOf(x)) is wrong twice: it is false for the first position and true for "not found". Prefer includes when you only want a yes or no.`
      ],
      analogy: `Ask three neighbours whether they have seen your cat. One says "no", one shrugs, and one says "minus one". You need to know the third neighbour to understand him.`,
      wrongCode: `const schedule = [{ show: "Jazz Hour", hour: 20 }, { show: "News", hour: 18 }];
const jazz = schedule.find((slot) => slot.show === "Jazz Hour");
console.log(jazz.hour);`,
      compilerError: `index.ts(3,13): error TS18048: 'jazz' is possibly 'undefined'.`,
      code: `const schedule = [{ show: "Jazz Hour", hour: 20 }, { show: "News", hour: 18 }];

const names = schedule.map((slot) => slot.show);
console.log(names.indexOf("Jazz Hour"), names.indexOf("Quiz"), names.includes("Quiz"));

const quiz = schedule.find((slot) => slot.show === "Quiz");
console.log(quiz === undefined ? "no quiz today" : quiz.hour);

const digits = "FM 98".match(/\\d+/);
console.log(digits === null ? "no digits" : digits[0]);`,
      compilerResult: `No errors.`,
      output: `0 -1 false
no quiz today
98`,
      note: `Comparing with === undefined or === null is explicit and works for every value, including 0 and the empty string.`
    }
  ]
};

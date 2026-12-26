import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What for...of asks of a value`,
  level: `beginner`,
  paragraphs: [
    `A loop does not care whether it gets an array. It looks for a method under the special key Symbol.iterator, calls it once, and receives an object with a next method. Then it calls next again and again. Each answer has a value and a flag named done. As soon as done is true, the loop ends.`,
    `This agreement is called the iteration protocol, and TypeScript describes it with interfaces. When you write for (const x of thing), the compiler checks whether thing fulfils Iterable. If it does, the type of x is the element type. If not, you get TS2488 with the exact name of the method that is missing.`,
    `You can do by hand what the loop does. That is seldom useful in real code, but doing it once removes the mystery.`
  ],
  analogy: `At the cheese counter you pull a number and somebody calls "next". You do not see the queue system behind the wall. You only know the word that makes things move, and the sign that says "closed".`,
  wrongCode: `const washingUp = { monday: "Ruth", tuesday: "Emre" };

for (const person of washingUp) {
  console.log(person);
}`,
  compilerError: `index.ts(3,22): error TS2488: Type '{ monday: string; tuesday: string; }' must have a '[Symbol.iterator]()' method that returns an iterator.`,
  code: `const washingUp = new Set(["Ruth", "Emre"]);

for (const person of washingUp) {
  console.log("loop:", person);
}

const cursor = washingUp[Symbol.iterator]();
console.log(cursor.next());
console.log(cursor.next());
console.log(cursor.next());`,
  compilerResult: `No errors.`,
  output: `loop: Ruth
loop: Emre
{ value: 'Ruth', done: false }
{ value: 'Emre', done: false }
{ value: undefined, done: true }`,
  note: `For a plain object, iterate over Object.entries(washingUp). It returns an array, and arrays are iterable.`,
  mistakes: [
    `Mixing up for...of and for...in. The second goes over property names and gives you strings, even for arrays.`,
    `Changing a collection while a loop is running over it. An array iterator looks at the current length each time, so pushing in the loop can keep it going forever.`
  ],
  edgeCases: [
    `Strings are iterable by code point, not by index. An emoji that takes two positions in the string is one step in the loop.`
  ],
  subsections: [
    {
      heading: `1.1 Iterable, Iterator and IterableIterator`,
      level: `beginner`,
      paragraphs: [
        `Three names, two roles. An Iterable<T> is something you can start: it has the Symbol.iterator method. An Iterator<T> is a run in progress: it has next. One iterable can start many independent runs, like a book that several people read at the same time, each with a bookmark.`,
        `IterableIterator<T> is both in one object. It has next, and its Symbol.iterator method returns the object itself. This is what map.entries() and array.values() give you in TypeScript 5.0. The purpose is comfort: you can put such a run directly into a loop.`,
        `For parameters, ask for as little as possible. If your function only loops once, take Iterable<T>, and callers may pass arrays, sets, map keys or generators.`
      ],
      analogy: `A hiking trail is there for everyone, and each walker is at a different spot. The trail is the iterable, the walker is the iterator.`,
      wrongCode: `function firstTwo(run: Iterator<string>): string[] {
  const found: string[] = [];
  for (const item of run) {
    if (found.push(item) === 2) break;
  }
  return found;
}`,
      compilerError: `index.ts(3,22): error TS2488: Type 'Iterator<string, any, undefined>' must have a '[Symbol.iterator]()' method that returns an iterator.`,
      code: `function longest(words: Iterable<string>): string {
  let best = "";
  for (const word of words) {
    if (word.length > best.length) best = word;
  }
  return best;
}

const flavours = new Map([["fig", 3], ["elderflower", 1], ["plum", 6]]);

console.log(longest(["mint", "basil"]));
console.log(longest(new Set(["oat", "barley"])));
console.log(longest(flavours.keys()));`,
      compilerResult: `No errors.`,
      output: `basil
barley
elderflower`,
      note: `An Iterator without Symbol.iterator cannot be used in for...of. If you need to accept one, ask for IterableIterator instead.`
    },
    {
      heading: `1.2 Reading a result object correctly`,
      level: `intermediate`,
      paragraphs: [
        `next returns IteratorResult<T, TReturn>. That is a union of two shapes: one with done: false or without done and a value of type T, and one with done: true and the final value of type TReturn. Test done and the compiler narrows value. It works like any other discriminated union.`,
        `There is a trap in the default. TReturn is any for Iterator<T>, and T | any is any. So if you read value before you test done, you get an unchecked any without having written the word. The first version below compiles for this reason and fails when it runs.`
      ],
      analogy: `The parcel locker shows either a compartment number or "no parcels". If you walk to a compartment without reading the screen, you may be pulling at a locked door.`,
      wrongCode: `const bakes: Iterator<string> = ["rye", "spelt"].values();
bakes.next();
bakes.next();

const third = bakes.next().value;
console.log(third.toUpperCase());`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'toUpperCase')`,
      code: `const bakes: Iterator<string> = ["rye", "spelt"].values();

function nextBake(run: Iterator<string>): string {
  const step = run.next();
  if (step.done) {
    return "shelf is empty";
  }
  return step.value.toUpperCase();
}

console.log(nextBake(bakes), nextBake(bakes), nextBake(bakes));`,
      compilerResult: `No errors.`,
      output: `RYE SPELT shelf is empty`,
      note: `TypeScript 5.6 added a strictBuiltinIteratorReturn option that gives built-in iterators undefined here. In 5.0 you help yourself by testing done first.`
    }
  ]
};

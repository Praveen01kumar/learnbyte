import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Writing an iterator by hand`,
  level: `intermediate`,
  paragraphs: [
    `To make your own type iterable, add a method named [Symbol.iterator] that returns an object with next. The state of the run, a position for example, lives in a local variable of that method. The class implements Iterable<T>, and this gives you an early error if the shape is not right.`,
    `next must return an object in both cases. While there is something to deliver, return done: false and the value. At the end return done: true and a value of undefined. The library type demands the value property even at the end, so leaving it out is an error.`,
    `Most of the time you would use a generator for this, as shown in the next topic. The long form is worth knowing because generators produce exactly this kind of object, and because you will find it in older libraries.`
  ],
  analogy: `A cable car has cabins going round. The mechanism only needs to know which cabin comes next, and it announces when the last one of the day has left.`,
  wrongCode: `class Countdown implements Iterable<number> {
  constructor(private readonly from: number) {}

  [Symbol.iterator](): Iterator<number> {
    let current = this.from;
    return {
      next: () => (current > 0 ? { done: false, value: current-- } : { done: true }),
    };
  }
}`,
  compilerError: `index.ts(7,19): error TS2322: Type '{ done: false; value: number; } | { done: true; value?: undefined; }' is not assignable to type 'IteratorResult<number, any>'.
  Type '{ done: true; value?: undefined; }' is not assignable to type 'IteratorResult<number, any>'.
    Type '{ done: true; value?: undefined; }' is not assignable to type 'IteratorReturnResult<any>'.
      Property 'value' is optional in type '{ done: true; value?: undefined; }' but required in type 'IteratorReturnResult<any>'.`,
  code: `class Countdown implements Iterable<number> {
  constructor(private readonly from: number) {}

  [Symbol.iterator](): Iterator<number> {
    let current = this.from;
    return {
      next: () => (current > 0 ? { done: false, value: current-- } : { done: true, value: undefined }),
    };
  }
}

const launch = new Countdown(3);
console.log([...launch]);
console.log(Math.max(...launch), Array.from(launch, (second) => \`T-\${second}\`));`,
  compilerResult: `No errors.`,
  output: `[ 3, 2, 1 ]
3 [ 'T-3', 'T-2', 'T-1' ]`,
  note: `The same object was iterated three times and started from the top each time. That works because current is created inside the method.`,
  mistakes: [
    `Keeping the position in a field of the class. The second loop then starts where the first stopped, or finds nothing.`,
    `Forgetting to ever return done: true. Spread and Array.from try to collect everything and run until memory is full.`
  ],
  edgeCases: [
    `Every step creates a small result object. JavaScript engines handle this well, but a plain index loop over an array remains the fastest option in very hot code.`
  ],
  subsections: [
    {
      heading: `2.1 One run or many`,
      level: `intermediate`,
      paragraphs: [
        `Decide deliberately whether each loop starts afresh. A collection should: its Symbol.iterator returns a new object per call. A run through something that is used up, such as lines from a stream, cannot, so its Symbol.iterator returns this.`,
        `The types do not tell you which kind you have. An IterableIterator is assignable to Iterable, and a function that loops twice over its parameter receives nothing the second time. If you need two passes, copy into an array first, or ask for a type that promises repetition, for example a readonly array or a ReadonlySet.`
      ],
      analogy: `A box of matches and a lighter both give you fire. With the matches, though, every use leaves one fewer in the box, and nobody notices from the outside.`,
      wrongCode: `function average(grams: Iterable<number>): number {
  let count = 0;
  let sum = 0;
  for (const _ of grams) count += 1;
  for (const gram of grams) sum += gram;
  return sum / count;
}

const eggs = new Map([["a", 58], ["b", 62]]);
console.log(average([58, 62]));
console.log(average(eggs.values()));`,
      compilerError: `No compiler error. At runtime:
60
0`,
      code: `function average(grams: Iterable<number>): number {
  let count = 0;
  let sum = 0;
  for (const gram of grams) {
    count += 1;
    sum += gram;
  }
  return count === 0 ? 0 : sum / count;
}

const eggs = new Map([["a", 58], ["b", 62]]);
console.log(average(eggs.values()));

const run = eggs.values();
console.log(run[Symbol.iterator]() === run, eggs[Symbol.iterator]() === eggs[Symbol.iterator]());`,
      compilerResult: `No errors.`,
      output: `60
true false`,
      note: `The comparison in the last line is a quick test: if an object returns itself, it can be used once.`
    },
    {
      heading: `2.2 Being told that the loop has stopped`,
      level: `advanced`,
      paragraphs: [
        `A loop may end before the iterator does, through break, return or an exception. The protocol has an optional method for that case. If the iterator has a return method, for...of calls it when it leaves early. Array destructuring does the same when it has taken what it needs.`,
        `This is the place to release what the run holds: a file handle, a timer, a lock. After a normal end, return is not called, because then next already knew that it was finished. A hand-written iterator therefore has to clean up in two places.`
      ],
      analogy: `If you leave a guided tour before the end, please hand back the audio guide at the desk. If you stay to the end, the guide collects it.`,
      wrongCode: `const tour: Iterator<string> = ["hall", "tower"].values();

tour.next();
tour.return();`,
      compilerError: `index.ts(4,1): error TS2722: Cannot invoke an object which is possibly 'undefined'.`,
      code: `function tour(rooms: string[]): Iterable<string> {
  return {
    [Symbol.iterator](): Iterator<string> {
      let index = 0;
      console.log("audio guide handed out");
      const giveBack = (): void => console.log("audio guide returned");
      return {
        next() {
          if (index < rooms.length) return { done: false, value: rooms[index++] };
          giveBack();
          return { done: true, value: undefined };
        },
        return() {
          giveBack();
          return { done: true, value: undefined };
        },
      };
    },
  };
}

for (const room of tour(["hall", "tower", "cellar"])) {
  console.log(room);
  if (room === "tower") break;
}
const [firstRoom] = tour(["chapel", "garden"]);
console.log("only saw the", firstRoom);`,
      compilerResult: `No errors.`,
      output: `audio guide handed out
hall
tower
audio guide returned
audio guide handed out
audio guide returned
only saw the chapel`,
      note: `return is optional in the Iterator type, so a manual call has to be written as tour.return?.(). Generators always have it.`
    }
  ]
};

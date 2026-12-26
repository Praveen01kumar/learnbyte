import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A range you can loop over twice`,
    task: `Write a class Steps with a start, an end and a step width that implements Iterable<number>. Two loops over the same object must give the same numbers. Use a generator method.`,
    hint: `A method named *[Symbol.iterator]() creates a new generator with each call, so the position is never shared.`,
    solution: `class Steps implements Iterable<number> {
  constructor(private readonly start: number, private readonly end: number, private readonly width: number) {}

  *[Symbol.iterator](): Generator<number, void, undefined> {
    for (let value = this.start; value <= this.end; value += this.width) yield value;
  }
}

const quarters = new Steps(0, 45, 15);
console.log([...quarters]);
console.log([...quarters].length);`,
    expectedOutput: `[ 0, 15, 30, 45 ]
4`
  },
  {
    title: `Zip two sequences`,
    task: `Write a generic generator zip(left, right) that takes two iterables with different element types and yields pairs. It stops when the shorter one ends. Make sure that both sources are closed if the consumer stops early.`,
    hint: `Loop over one source with for...of and drive the other by hand. A finally block with return?.() closes the second one.`,
    solution: `function* zip<Left, Right>(left: Iterable<Left>, right: Iterable<Right>): Generator<[Left, Right], void, undefined> {
  const other = right[Symbol.iterator]();
  try {
    for (const item of left) {
      const partner = other.next();
      if (partner.done) return;
      yield [item, partner.value];
    }
  } finally {
    other.return?.();
  }
}

const seats = new Set([11, 12, 13]);
for (const [guest, seat] of zip(["Noor", "Pieter"], seats)) {
  console.log(guest.padEnd(8), seat + 1);
}`,
    expectedOutput: `Noor     12
Pieter   13`
  },
  {
    title: `A guessing game as a conversation`,
    task: `Write a generator guess(low, high) that yields a proposal and expects "higher", "lower" or "correct". It halves the interval each time and returns the number of attempts. Play it automatically against a secret number and print the proposals.`,
    hint: `The type is Generator<number, number, Hint>. The first next() has no argument, and the loop runs until done is true.`,
    solution: `type Hint = "higher" | "lower" | "correct";

function* guess(low: number, high: number): Generator<number, number, Hint> {
  for (let attempts = 1; ; attempts += 1) {
    const proposal = Math.floor((low + high) / 2);
    const hint = yield proposal;
    if (hint === "correct") return attempts;
    if (hint === "higher") low = proposal + 1;
    else high = proposal - 1;
  }
}

const secret = 37;
const game = guess(1, 100);
let turn = game.next();
while (!turn.done) {
  console.log("is it", turn.value);
  turn = game.next(turn.value === secret ? "correct" : turn.value < secret ? "higher" : "lower");
}
console.log(\`found after \${turn.value} attempts\`);`,
    expectedOutput: `is it 50
is it 25
is it 37
found after 3 attempts`
  }
];

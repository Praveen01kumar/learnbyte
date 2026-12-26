import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Talking to a paused generator`,
  level: `advanced`,
  paragraphs: [
    `So far values only came out. next can also carry something in. The argument of next becomes the result of the yield at which the generator is waiting. The function turns into a conversation: it states something, waits, and continues with the answer.`,
    `The type of the answer is TNext. Annotate it, because the compiler often cannot infer it. An unannotated variable that receives a yield without any other hint leads to TS7057 under strict settings.`,
    `When is this worth it? For step-by-step processes where the state would otherwise be spread over several fields: a dialogue, a parser fed in portions, a running calculation. For a simple list of values you do not need it.`
  ],
  analogy: `A fitting at the tailor: he pins the sleeve and asks "how does that feel?" Only after your answer does he pin the next one, and what he does depends on what you said.`,
  wrongCode: `function* fitting() {
  const sleeve = yield "How is the sleeve?";
  console.log(sleeve);
}`,
  compilerError: `index.ts(2,18): error TS7057: 'yield' expression implicitly results in an 'any' type because its containing generator lacks a return-type annotation.`,
  code: `type Answer = "too long" | "fine";

function* fitting(sleeveCm: number): Generator<string, number, Answer> {
  let answer = yield \`Sleeve at \${sleeveCm} cm?\`;
  while (answer === "too long") {
    sleeveCm -= 1;
    answer = yield \`Shortened to \${sleeveCm} cm. Now?\`;
  }
  return sleeveCm;
}

const session = fitting(64);
console.log(session.next().value);
console.log(session.next("too long").value);
console.log(session.next("too long").value);
console.log(session.next("fine"));`,
  compilerResult: `No errors.`,
  output: `Sleeve at 64 cm?
Shortened to 63 cm. Now?
Shortened to 62 cm. Now?
{ value: 62, done: true }`,
  note: `One yield does two things: it sends the question out and receives the answer. Between the two lies as much time as the caller likes.`,
  mistakes: [
    `Using for...of on a generator that expects answers. The loop always sends undefined, and the compiler refuses with TS2763 if TNext does not allow that.`,
    `Turning every small state machine into a generator. If the states have names and you want to save them, a plain object with a status field is easier to inspect.`
  ],
  edgeCases: [
    `A generator cannot be copied or stored. Its position lives in the engine, so you cannot write it to a database and continue tomorrow.`
  ],
  subsections: [
    {
      heading: `5.1 The first answer goes nowhere`,
      level: `advanced`,
      paragraphs: [
        `When you call next for the first time, the generator is not waiting at a yield. It is standing at the very beginning. A value you pass there is lost, without an error at runtime.`,
        `TypeScript cannot help much either. next accepts either no argument or one of type TNext, at any time. It does not know whether this is the first call, and it does not complain if you forget the argument later, in which case the body receives undefined although the type says otherwise.`,
        `A small wrapper makes this safe: it performs the first next itself and offers only a function that takes a value.`
      ],
      analogy: `Shouting your order before the kitchen hatch has opened is no use. Nobody is there to hear it. Wait until somebody looks out, then speak.`,
      wrongCode: `function* runningTotal(): Generator<number, never, number> {
  let total = 0;
  while (true) {
    const amount = yield total;
    total += amount;
  }
}

const till = runningTotal();
console.log(till.next(500).value);
console.log(till.next(250).value);
console.log(till.next().value);`,
      compilerError: `No compiler error. At runtime:
0
250
NaN`,
      code: `function* runningTotal(): Generator<number, never, number> {
  let total = 0;
  while (true) {
    const amount = yield total;
    total += amount;
  }
}

function openTill(): (amount: number) => number {
  const till = runningTotal();
  till.next();
  return (amount) => till.next(amount).value;
}

const add = openTill();
console.log(add(500));
console.log(add(250));`,
      compilerResult: `No errors. The return type never says that the loop does not end, so value is a number without a test for done.`,
      output: `500
750`,
      note: `In the wrong version the 500 disappears and the missing argument ends in NaN. Neither the compiler nor the runtime says a word.`
    },
    {
      heading: `5.2 Ending early: return, throw and finally`,
      level: `advanced`,
      paragraphs: [
        `Besides next, the caller has two more buttons. return(value) ends the generator at the current yield, as if a return statement stood there. throw(error) raises an exception at that place, which the body may catch in order to continue.`,
        `For cleaning up, use try and finally around the yield. The finally block runs in all cases: at the normal end, with break in the loop, with return and with an error. That is one place instead of the two in a hand-written iterator.`,
        `One exception deserves your attention. If the generator was never started, there is no try block that has been entered, and finally does not run. So acquire resources inside the body, never before it.`
      ],
      analogy: `Whether the band finishes the set, the singer gets hoarse or the landlord pulls the plug, somebody has to carry the drums back to the van. If the band never went on stage, the drums are still in the van.`,
      wrongCode: `function* rehearsal(): Generator<string, string, undefined> {
  yield "verse";
  return "done";
}

const evening = rehearsal();
evening.next();
evening.return(22);`,
      compilerError: `index.ts(8,16): error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.`,
      code: `function* rehearsal(songs: string[]): Generator<string, string, undefined> {
  console.log("drums out of the van");
  try {
    for (const song of songs) {
      try {
        yield song;
      } catch (problem) {
        yield \`short break: \${problem instanceof Error ? problem.message : "unknown"}\`;
      }
    }
    return "all songs played";
  } finally {
    console.log("drums back into the van");
  }
}

const evening = rehearsal(["Low Tide", "Paper Moon", "Encore"]);
console.log(evening.next().value);
console.log(evening.throw(new Error("broken string")).value);
console.log(evening.next().value);
console.log(evening.return("neighbours complained"));

console.log(rehearsal(["never played"]).return("cancelled"));`,
      compilerResult: `No errors.`,
      output: `drums out of the van
Low Tide
short break: broken string
Paper Moon
drums back into the van
{ value: 'neighbours complained', done: true }
{ value: 'cancelled', done: true }`,
      note: `In the last line neither message about the drums is printed. The generator was closed before its first statement.`
    }
  ]
};

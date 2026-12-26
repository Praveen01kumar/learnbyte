import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Generators: functions that pause`,
  level: `intermediate`,
  paragraphs: [
    `A function declared with function* does not run when you call it. It returns a generator object. The first next starts the body, which runs to the first yield and stops there. The value after yield is what the caller receives. The next call continues after the yield, with all local variables as they were.`,
    `A generator object fulfils the whole protocol. It has next, return, throw, and a Symbol.iterator that returns itself. You write a loop with yield, and the bookkeeping with position and done from the previous topic is gone.`,
    `TypeScript infers the type from the body. A generator that yields strings and has no return statement gets the type Generator<string, void, unknown>.`
  ],
  analogy: `A storyteller stops at the exciting point each evening. The next evening she continues in the middle of the sentence. She has not started again and has not forgotten who was in the cave.`,
  wrongCode: `function* trainAnnouncements(platform: number): Generator<string> {
  yield \`Platform \${platform}: please stand back\`;
  yield platform;
}`,
  compilerError: `index.ts(3,9): error TS2322: Type 'number' is not assignable to type 'string'.`,
  code: `function* trainAnnouncements(platform: number) {
  console.log("(microphone on)");
  yield \`Platform \${platform}: please stand back\`;
  console.log("(waiting for the train)");
  yield \`Platform \${platform}: doors closing\`;
  console.log("(microphone off)");
}

const speaker = trainAnnouncements(4);
console.log("nothing has happened yet");
console.log(speaker.next().value);
console.log(speaker.next().value);
console.log(speaker.next());`,
  compilerResult: `No errors.`,
  output: `nothing has happened yet
(microphone on)
Platform 4: please stand back
(waiting for the train)
Platform 4: doors closing
(microphone off)
{ value: undefined, done: true }`,
  note: `Compare the order of the lines with the code. The first statement of the body runs only after "nothing has happened yet".`,
  mistakes: [
    `Calling a generator for its side effects and ignoring the result. Without next or a loop, not one line of the body is executed.`,
    `Writing yield inside a callback, for example in forEach. The callback is its own function, and yield is not allowed there. Use for...of.`
  ],
  edgeCases: [
    `There is no arrow form. Use function* or, in objects and classes, a method with a star in front of its name.`
  ],
  subsections: [
    {
      heading: `3.1 The three type parameters of Generator`,
      level: `intermediate`,
      paragraphs: [
        `Generator<T, TReturn, TNext> describes three streams of values. T is what yield hands out. TReturn is what a return statement gives at the end. TNext is what the caller may pass into next, which arrives in the body as the result of the yield expression.`,
        `If you leave out the last two, you get any for TReturn and unknown for TNext. So Generator<string> is convenient, and it silently opens the any gap from earlier. In code that other people use, write all three, usually Generator<string, void, undefined> for a simple producer.`
      ],
      analogy: `A vending machine has a slot where things come out, a display that says something at the end, and an opening where you put things in. To describe the machine, you have to say something about all three.`,
      wrongCode: `function* pour(cups: number): Generator<string, number, undefined> {
  for (let cup = 1; cup <= cups; cup += 1) {
    yield \`cup \${cup}\`;
  }
  return "pot is empty";
}`,
      compilerError: `index.ts(5,3): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `function* pour(cups: number): Generator<string, number, undefined> {
  for (let cup = 1; cup <= cups; cup += 1) {
    yield \`cup \${cup}\`;
  }
  return cups * 150;
}

const pot = pour(2);
let step = pot.next();
while (!step.done) {
  console.log(step.value);
  step = pot.next();
}
console.log("millilitres poured:", step.value);

console.log([...pour(2)]);`,
      compilerResult: `No errors. After the loop, done is true and value has type number, the declared return type.`,
      output: `cup 1
cup 2
millilitres poured: 300
[ 'cup 1', 'cup 2' ]`,
      note: `for...of and spread throw the return value away. The last line shows only the cups. To get it, call next yourself or use yield*, which comes later.`
    },
    {
      heading: `3.2 Which type belongs in the signature`,
      level: `intermediate`,
      paragraphs: [
        `You have a choice for the return type. Iterable<T> promises the least: callers can loop. IterableIterator<T> adds next. Generator adds return, throw and the other two type parameters. The compiler accepts all three for a function*.`,
        `A narrow promise leaves you free. If a function returns Iterable<T>, you may later return an array and nobody has to change their code. The other side of the coin: with Iterable as return type, a return statement with a value of any type is accepted, since TReturn is any there.`
      ],
      analogy: `An advertisement that says "warm lunch" lets the cook decide each morning. One that says "lentil soup, stirred by hand" binds him.`,
      wrongCode: `function* evenHours(): Iterable<number> {
  for (let hour = 0; hour < 24; hour += 2) yield hour;
}

const hours = evenHours();
console.log(hours.next().value);`,
      compilerError: `index.ts(6,19): error TS2339: Property 'next' does not exist on type 'Iterable<number>'.`,
      code: `function* evenHours(limit: number): Iterable<number> {
  for (let hour = 0; hour < limit; hour += 2) yield hour;
}

function fixedHours(): Iterable<number> {
  return [6, 14, 22];
}

function timetable(hours: Iterable<number>): string {
  return Array.from(hours, (hour) => \`\${hour}:00\`).join(" ");
}

console.log(timetable(evenHours(8)));
console.log(timetable(fixedHours()));`,
      compilerResult: `No errors.`,
      output: `0:00 2:00 4:00 6:00
6:00 14:00 22:00`,
      note: `My rule: Iterable for functions whose result is looped over, Generator with all three parameters where callers use next with values or need the return value.`
    }
  ]
};

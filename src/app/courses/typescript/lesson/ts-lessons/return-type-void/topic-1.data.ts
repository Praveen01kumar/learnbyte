import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A return type for functions that act`,
  level: `beginner`,
  paragraphs: [
    `Some functions are called for their answer, others for their effect. A function that computes a price has an answer. A function that writes a line to a log, moves a robot or clears a list has an effect, and nothing sensible to hand back. For the second kind you write void after the parameter list.`,
    `At runtime each JavaScript function gives something back. Without a return statement that something is undefined. void does not alter this. The annotation is erased, and calling the function still yields undefined. What it does is tell readers and the checker that this value carries no meaning.`,
    `The checker acts on it in both directions. Inside the function, returning a real value becomes an error. Outside, trying to use the result does too. That second half is the useful one: it catches code that assumes a function reports back when it does not.`
  ],
  analogy: `You ask a neighbour to water the plants. The plants get watered, and you do not stand there with your hand out waiting for something. If he does press something into your hand, it was not part of the deal.`,
  wrongCode: `function switchLamp(on: boolean): void {
  console.log(on ? "lamp lit" : "lamp dark");
}

const wasLit: boolean = switchLamp(true);`,
  compilerError: `index.ts(5,7): error TS2322: Type 'void' is not assignable to type 'boolean'.`,
  code: `function switchLamp(on: boolean): void {
  console.log(on ? "lamp lit" : "lamp dark");
}

function lampReport(on: boolean): string {
  return on ? "visible from 18 miles" : "out of service";
}

switchLamp(true);
console.log(lampReport(true));`,
  compilerResult: `No errors.`,
  emittedJs: `function switchLamp(on) {
    console.log(on ? "lamp lit" : "lamp dark");
}
function lampReport(on) {
    return on ? "visible from 18 miles" : "out of service";
}
switchLamp(true);
console.log(lampReport(true));`,
  output: `lamp lit
visible from 18 miles`,
  note: `A good first question about any function is whether its name promises an answer. getTotal should not be void, and saveTotal often may be.`,
  mistakes: [
    `Leaving a function void although it can fail in an expected way. Callers then have no means of finding out. Return a result, or throw.`,
    `Using void as the type of a variable or an object property. It is legal and says nothing. The type belongs in return position.`
  ],
  edgeCases: [
    `Returning nothing is not faster than returning a value. Pick the type by meaning.`
  ],
  subsections: [
    {
      heading: `1.1 What you may write inside`,
      level: `beginner`,
      paragraphs: [
        `A void function can have return statements, as long as they return nothing. A bare return is the normal way to stop early. return undefined is accepted as well. return null is not, and neither is any other value.`,
        `Early exits are common in functions with effects: check whether there is anything to do, and leave if not.`
      ],
      analogy: `A cleaner who finds the room already clean closes the door and moves on. No report is needed. Leaving a note that says "zero" would only make people wonder.`,
      wrongCode: `function sweep(room: string, dusty: boolean): void {
  if (!dusty) {
    return null;
  }
  console.log(\`sweeping \${room}\`);
}`,
      compilerError: `index.ts(3,5): error TS2322: Type 'null' is not assignable to type 'void'.`,
      code: `function sweep(room: string, dusty: boolean): void {
  if (!dusty) {
    return;
  }
  console.log(\`sweeping \${room}\`);
}

sweep("library", true);
sweep("vault", false);
sweep("hall", true);`,
      compilerResult: `No errors.`,
      output: `sweeping library
sweeping hall`,
      note: `If you want the caller to know whether the work was done, return a boolean and drop the void. A second function that asks the same question is worse.`
    },
    {
      heading: `1.2 void and undefined are not the same type`,
      level: `intermediate`,
      paragraphs: [
        `undefined can be assigned to void. The reverse fails: a void result does not fit where undefined is expected. That seems picky until you remember what void stands for. The value behind it might be anything, so claiming that it is undefined would be a guess.`,
        `There is a difference when you declare functions too. A function annotated : undefined has to contain a return statement on TypeScript 5.0, even if it is only return;. Version 5.1 dropped this requirement (course only, not usable in this site's code). A void function never had it.`
      ],
      analogy: `"The box is empty" is a statement you can check. "Never mind what is in the box" is not a statement about the contents at all.`,
      wrongCode: `function ringBell(times: number): void {
  console.log("ding ".repeat(times).trim());
}

const outcome: undefined = ringBell(2);

function resetBell(): undefined {
  console.log("reset");
}`,
      compilerError: `index.ts(5,7): error TS2322: Type 'void' is not assignable to type 'undefined'.
index.ts(7,23): error TS2355: A function whose declared type is neither 'void' nor 'any' must return a value.`,
      code: `function ringBell(times: number): void {
  console.log("ding ".repeat(times).trim());
}

function findRinger(day: string): string | undefined {
  if (day === "Sunday") {
    return "Matilda";
  }
  return undefined;
}

ringBell(2);
console.log(findRinger("Sunday") ?? "nobody");
console.log(findRinger("Monday") ?? "nobody");`,
      compilerResult: `No errors.`,
      output: `ding ding
Matilda
nobody`,
      note: `Use undefined in a return type when absence is an answer, as in findRinger. Use void when there is no answer.`
    }
  ]
};

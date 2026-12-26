import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Giving a method its signature`,
  level: `beginner`,
  paragraphs: [
    `A method is written like a function without the function keyword: a name, typed parameters, a return type after the colon and a body. Calls are checked for the number and types of the arguments. The result can be used according to the return type.`,
    `Think of the signature as the part people read. Most callers never open the body. If nextBus returns number | undefined, they know there may be no bus. If it returns number and secretly gives -1, they will find out on a Sunday.`,
    `At runtime the method is a function on the prototype, shared by all instances. The types are erased, so calls from plain JavaScript are not checked at all.`
  ],
  analogy: `The sign at a dry cleaner's says what you hand in, what you get back and by when. Nobody needs a tour of the machines to decide whether to leave a coat there.`,
  wrongCode: `class BusStop {
  private departures = [8, 23, 38, 53];

  nextBus(minute: number): number {
    return this.departures.find((time) => time >= minute);
  }
}`,
  compilerError: `index.ts(5,5): error TS2322: Type 'number | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.`,
  code: `class BusStop {
  private departures = [8, 23, 38, 53];

  nextBus(minute: number): number | undefined {
    return this.departures.find((time) => time >= minute);
  }

  sign(minute: number): string {
    const next = this.nextBus(minute);
    return next === undefined ? "next hour" : \`in \${next - minute} min\`;
  }
}

const stop = new BusStop();
console.log(stop.sign(20));
console.log(stop.sign(55));`,
  compilerResult: `No errors.`,
  output: `in 3 min
next hour`,
  note: `Array.find is typed with undefined in its result, so the compiler forced the question. Answer it in the return type, not with an exclamation mark.`,
  mistakes: [
    `Returning magic values such as -1 or an empty string for "nothing found". They fit the type and get used as if they were real results.`,
    `Doing two jobs in one method and describing it with a boolean parameter. Two methods with clear names are easier to type and to call.`
  ],
  edgeCases: [
    `A method declared void may still be used in an expression, but the result has type void and cannot be assigned to anything useful.`
  ],
  subsections: [
    {
      heading: `1.1 Written or inferred return types`,
      level: `beginner`,
      paragraphs: [
        `Leave out the return type and TypeScript works it out from the return statements. For short private helpers that is fine. For public methods I write it down, because an inferred type follows every slip in the body. Add a branch that returns nothing, and the type silently becomes string | undefined for all callers.`,
        `With the type written, the error appears in the method that caused it.`
      ],
      analogy: `If you agree a price beforehand, a surprising bill is the plumber's problem. Without an agreement it is yours.`,
      wrongCode: `class LibraryFine {
  constructor(readonly daysLate: number) {}

  message(): string {
    if (this.daysLate > 0) {
      return \`\${this.daysLate * 0.2} euro\`;
    }
  }
}`,
      compilerError: `index.ts(4,14): error TS2366: Function lacks ending return statement and return type does not include 'undefined'.`,
      code: `class LibraryFine {
  constructor(readonly daysLate: number) {}

  private amount() {
    return Math.min(this.daysLate * 0.2, 10);
  }

  message(): string {
    if (this.daysLate <= 0) {
      return "nothing to pay";
    }
    return \`\${this.amount().toFixed(2)} euro\`;
  }
}

console.log(new LibraryFine(12).message());
console.log(new LibraryFine(400).message());
console.log(new LibraryFine(0).message());`,
      compilerResult: `No errors.`,
      output: `2.40 euro
10.00 euro
nothing to pay`,
      note: `Hover over a method without a return type now and then. If the inferred type surprises you, write down the one you meant.`
    },
    {
      heading: `1.2 Async methods`,
      level: `beginner`,
      paragraphs: [
        `Put async in front and the method returns a promise. The return type has to say so: Promise<string>, never just string. Callers who forget await then get an error as soon as they use the result like a finished value.`,
        `An exception thrown inside an async method becomes a rejected promise. A try/catch around the call catches it only together with await.`
      ],
      analogy: `A numbered ticket from the photo lab is not the photo. You can put it in your wallet, but you cannot frame it.`,
      wrongCode: `class TranslationDesk {
  async translate(word: string): string {
    return word === "ship" ? "Schiff" : word;
  }
}`,
      compilerError: `index.ts(2,34): error TS1064: The return type of an async function or method must be the global Promise<T> type. Did you mean to write 'Promise<string>'?`,
      code: `class TranslationDesk {
  private words = new Map([["ship", "Schiff"], ["bridge", "Brücke"]]);

  async translate(word: string): Promise<string> {
    const found = this.words.get(word);
    if (found === undefined) {
      throw new Error(\`no entry for \${word}\`);
    }
    return found;
  }
}

const desk = new TranslationDesk();
console.log(await desk.translate("bridge"));
try {
  await desk.translate("fjord");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `Brücke
no entry for fjord`,
      note: `If a method only sometimes needs to wait, make it async anyway. A return type of string | Promise<string> pushes the case distinction onto every caller.`
    }
  ]
};

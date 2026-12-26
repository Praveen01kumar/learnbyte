import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Chaining: types flow from call to call`,
  level: `intermediate`,
  paragraphs: [
    `A chain is nothing but a series of calls where each works on the result of the previous one. For the checker this is a small relay. Every step has an input type and an output type, and the methods offered after the dot depend on the type at that point.`,
    `Read a chain by naming the type after each step. A string becomes string[] through split, stays an array through map and filter, turns into a number with reduce or back into a string with join. When an error appears in the middle, hover over the previous call. The surprise is almost always there.`,
    `Callbacks in the chain need no annotations. Their parameters are typed from the array they run on, a mechanism called contextual typing.`
  ],
  analogy: `On a bottling line each station accepts what the last one delivers. If the capping station suddenly receives labels, the fault lies one station earlier.`,
  wrongCode: `const log = "caller:Ben;caller:Ida;caller:Sol";
const initials = log.split(";").map((entry) => entry.length).join("").map((part) => part);`,
  compilerError: `index.ts(2,71): error TS2339: Property 'map' does not exist on type 'string'.
index.ts(2,76): error TS7006: Parameter 'part' implicitly has an 'any' type.`,
  code: `const log = "caller:Ben;caller:Ida;jingle:4;caller:Sol";

const initials = log
  .split(";")
  .filter((entry) => entry.startsWith("caller:"))
  .map((entry) => entry.slice("caller:".length))
  .map((name) => name.charAt(0))
  .join("");

console.log(initials);`,
  compilerResult: `No errors.`,
  output: `BIS`,
  note: `One call per line makes long chains readable, and the line number in an error then points to the exact step.`,
  mistakes: [
    `Chaining twelve steps because it is possible. Give a name to an intermediate result as soon as you need a comment to explain it.`,
    `Putting a step that returns void in the middle. Everything after it has nothing to work with.`
  ],
  edgeCases: [
    `Each map and filter creates a new array. For everyday sizes that is fine. For millions of entries, a single loop saves memory.`
  ],
  subsections: [
    {
      heading: `4.1 Calls that end a chain`,
      level: `beginner`,
      paragraphs: [
        `forEach returns void and push returns the new length. Both compile happily at the end of a chain and break anything placed behind them. With push the message can be puzzling, because the next method is looked up on number.`,
        `If you want to look at values in the middle of a chain, use map and return the value unchanged after logging it.`
      ],
      analogy: `A relay runner who keeps the baton as a souvenir may be very fast. The team still loses.`,
      wrongCode: `const queue = ["Ode", "Rush"];
const upper = queue.push("Glow").map((title) => title.toUpperCase());`,
      compilerError: `index.ts(2,34): error TS2339: Property 'map' does not exist on type 'number'.
index.ts(2,39): error TS7006: Parameter 'title' implicitly has an 'any' type.`,
      code: `const queue = ["Ode", "Rush"];
const newLength = queue.push("Glow");

const upper = queue
  .map((title) => {
    console.log("checking", title);
    return title;
  })
  .map((title) => title.toUpperCase());

console.log(newLength, upper.join(" "));`,
      compilerResult: `No errors.`,
      output: `checking Ode
checking Rush
checking Glow
3 ODE RUSH GLOW`,
      note: `Returning from forEach gives you nothing. If the result matters, the method you want is map.`
    },
    {
      heading: `4.2 Building chainable methods with this`,
      level: `intermediate`,
      paragraphs: [
        `Your own classes can support chaining by returning this. Declare the return type as this too, or let it be inferred. It then means "the type of whatever object the method was called on". A subclass keeps its additional methods throughout the chain.`,
        `If you write the class name as the return type, the chain falls back to the base class after the first call.`
      ],
      analogy: `A shop assistant who says "come with me" and leads you to the next shelf stays with you. One who says "ask at the counter" sends you back to the entrance each time.`,
      wrongCode: `class Jingle {
  protected parts: string[] = [];
  add(part: string): Jingle {
    this.parts.push(part);
    return this;
  }
}

class LoopedJingle extends Jingle {
  repeat(times: number): string {
    return this.parts.join("-").repeat(times);
  }
}

new LoopedJingle().add("ding").repeat(2);`,
      compilerError: `index.ts(15,32): error TS2339: Property 'repeat' does not exist on type 'Jingle'.`,
      code: `class Jingle {
  protected parts: string[] = [];
  add(part: string): this {
    this.parts.push(part);
    return this;
  }
}

class LoopedJingle extends Jingle {
  repeat(times: number): string {
    return Array(times).fill(this.parts.join("-")).join(" ");
  }
}

console.log(new LoopedJingle().add("ding").add("dong").repeat(2));`,
      compilerResult: `No errors.`,
      output: `ding-dong ding-dong`,
      note: `Fluent methods that change the object are fine for builders. For values that are shared, return a new object instead.`
    }
  ]
};

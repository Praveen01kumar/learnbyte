import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What is left over is never`,
  level: `beginner`,
  paragraphs: [
    `Narrowing removes members from a union. When a switch has handled every member, nothing is left, and the type of the variable in the default branch is never. That is the empty type: it has no values, and nothing can be assigned to it except never itself.`,
    `Exhaustiveness checking uses this in reverse. You claim, at the place where nothing should be left, that the value is never. As long as all cases are covered, the claim is true. If one is missing, the variable still has a type, the claim is false, and you get an error.`,
    `Without such a claim TypeScript stays quiet. A switch that does not cover everything is valid JavaScript and often intended. The compiler cannot know that you wanted to be complete, so you have to tell it.`
  ],
  analogy: `After a school trip the teacher counts the children off the bus. The goal is an empty bus. If somebody is still sitting in a seat when the driver wants to lock up, the count was not finished.`,
  wrongCode: `type Source = "fm" | "stream" | "cassette";

function start(source: Source): void {
  switch (source) {
    case "fm":
      console.log("tuning in");
      break;
    case "stream":
      console.log("buffering");
      break;
  }
}

start("fm");
start("cassette");
console.log("no complaint from anyone");`,
  compilerError: `No compiler error. At runtime:
tuning in
no complaint from anyone`,
  code: `type Source = "fm" | "stream" | "cassette";

function start(source: Source): string {
  switch (source) {
    case "fm":
      return "tuning in";
    case "stream":
      return "buffering";
    case "cassette":
      return "rewinding first";
    default: {
      const leftOver: never = source;
      return leftOver;
    }
  }
}

const sources: Source[] = ["fm", "stream", "cassette"];
console.log(sources.map(start).join(", "));`,
  compilerResult: `No errors. In the default branch source has the type never, so the assignment is accepted.`,
  output: `tuning in, buffering, rewinding first`,
  note: `Delete one of the cases in your editor and watch the line with leftOver turn red. This is the entire idea, and all that follows is about writing it more comfortably.`,
  mistakes: [
    `Assuming that TypeScript warns about incomplete switches by itself. For a function that returns void it does not.`,
    `Writing a default that returns a fallback value and calling the switch complete.`
  ],
  edgeCases: [
    `never appears only after narrowing. If the variable has the type string, there is always something left over, and the check cannot succeed.`
  ],
  subsections: [
    {
      heading: `1.1 The return type as a simple check`,
      level: `beginner`,
      paragraphs: [
        `For functions that return something, you often get the check for free. Declare the return type, return in each case, and leave out the default. If a case is missing, the function can reach its end without a return, and the compiler reports TS2366.`,
        `The annotation is the decisive part. Without it, the compiler infers a union with undefined, and the error shows up somewhere at a caller, or not at all.`
      ],
      analogy: `A form with the note "every line must be filled in" comes back if a line is empty. A form without the note is filed away, gap included.`,
      wrongCode: `type Weather = "sun" | "rain" | "fog";

function advice(weather: Weather): string {
  switch (weather) {
    case "sun":
      return "take a hat";
    case "rain":
      return "take a coat";
  }
}`,
      compilerError: `index.ts(3,36): error TS2366: Function lacks ending return statement and return type does not include 'undefined'.`,
      code: `type Weather = "sun" | "rain" | "fog";

function advice(weather: Weather): string {
  switch (weather) {
    case "sun":
      return "take a hat";
    case "rain":
      return "take a coat";
    case "fog":
      return "take a lamp";
  }
}

const forecast: Weather[] = ["fog", "sun"];
console.log(forecast.map(advice).join("; "));`,
      compilerResult: `No errors.`,
      output: `take a lamp; take a hat`,
      note: `It does not work if the return type includes undefined, void or any. In such functions you need one of the explicit forms.`
    },
    {
      heading: `1.2 How the checker gets to never`,
      level: `intermediate`,
      paragraphs: [
        `Each case label is a comparison with a literal. In the branch the matching member remains, and for the following labels it is removed. The order makes no difference. In the default branch the compiler looks at what no label has claimed.`,
        `That only works with checks it understands. A comparison with a variable of type string, a call to a function that returns boolean, or a calculation removes nothing. In TypeScript 5.0 switch (true) does not narrow either. That came with 5.3 and is course only, not usable in this site's code.`
      ],
      analogy: `You tick the names on a guest list as people arrive. If somebody at the door says "a few have come in", you cannot tick anyone, although it may well be true.`,
      wrongCode: `type Size = "small" | "medium" | "large";
const isBig = (size: Size): boolean => size !== "small";

function cups(size: Size): number {
  if (size === "small") return 1;
  if (isBig(size)) return 2;
  const rest: never = size;
  return rest;
}`,
      compilerError: `index.ts(7,9): error TS2322: Type 'string' is not assignable to type 'never'.
  Type 'string' is not assignable to type 'never'.`,
      code: `type Size = "small" | "medium" | "large";
const isBig = (size: Size): size is "medium" | "large" => size !== "small";

function cups(size: Size): number {
  if (size === "small") return 1;
  if (isBig(size)) return 2;
  const rest: never = size;
  return rest;
}

console.log(cups("small"), cups("large"));`,
      compilerResult: `No errors.`,
      output: `1 2`,
      note: `A type predicate makes your own function count. Without it, the compiler sees just true or false.`
    }
  ]
};

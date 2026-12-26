import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What a type guard is`,
  level: `beginner`,
  paragraphs: [
    `A type guard is an expression that does two jobs. At runtime it produces true or false like any other condition. At compile time it tells the checker which members of a union can still be present in the code that follows. Remove the condition and both effects disappear together, which is the beauty of it: the knowledge cannot drift away from the evidence.`,
    `The type a variable was declared with never changes. What changes is the type the checker sees at a given line, sometimes called the narrowed type. Outside the if you are back to the full union.`,
    `Internally the compiler builds a flow graph of the function. Each reference to a variable is a node in that graph, and to find its type the checker walks backwards through the conditions and assignments that must have happened before the line could run. Every condition on the route filters the union a bit further.`
  ],
  analogy: `A post office worker picks up an item from the mixed tray. If it bends, it goes with the letters and gets a stamp. If it does not, it goes on the scale. One quick feel decides which set of rules applies from there on.`,
  wrongCode: `function trackingLabel(ref: string | number): string {
  return "TRK-" + ref.padStart(6, "0");
}`,
  compilerError: `index.ts(2,23): error TS2339: Property 'padStart' does not exist on type 'string | number'.
  Property 'padStart' does not exist on type 'number'.`,
  code: `function trackingLabel(ref: string | number): string {
  if (typeof ref === "number") {
    return "TRK-" + ref.toFixed(0).padStart(6, "0");
  }
  return "TRK-" + ref.trim().padStart(6, "0");
}

console.log(trackingLabel(482));
console.log(trackingLabel(" 77A "));`,
  compilerResult: `No errors.`,
  output: `TRK-000482
TRK-00077A`,
  note: `Hover over the variable in your editor, once inside the branch and once outside. Seeing two different types for one name makes the idea click faster than any explanation.`,
  mistakes: [
    `Using as string to get rid of the error. That changes what the compiler believes without checking anything, so a number still crashes on padStart.`,
    `Storing the type in a second variable, like isText = true, and expecting the compiler to connect a plain boolean flag you set by hand with the value.`
  ],
  edgeCases: [
    `Guards are normal JavaScript conditions, so their cost is one comparison. Nothing is added to your output for the narrowing itself.`
  ],
  subsections: [
    {
      heading: `1.1 Narrowing follows return, throw and else`,
      level: `beginner`,
      paragraphs: [
        `You rarely need an else. When a branch returns or throws, the code after it can only run if the condition was false, and the checker knows that. This makes the guard clause style, where awkward cases leave the function early, a natural fit for TypeScript.`,
        `Once two branches meet again, the types merge. If one path leaves a string and the other a number, the line below sees string | number.`
      ],
      analogy: `At a swimming pool entrance the attendant sends people without a ticket back to the desk. Nobody inside has to be asked again, because there is no way to be inside without one.`,
      wrongCode: `function lapPace(seconds: number | null): string {
  if (seconds === null) {
    console.log("no time recorded");
  }
  return seconds.toFixed(1);
}`,
      compilerError: `index.ts(5,10): error TS18047: 'seconds' is possibly 'null'.`,
      code: `function lapPace(seconds: number | null): string {
  if (seconds === null) {
    return "no time recorded";
  }
  return seconds.toFixed(1) + "s";
}

console.log(lapPace(31.25));
console.log(lapPace(null));`,
      compilerResult: `No errors.`,
      output: `31.3s
no time recorded`,
      note: `The wrong version tests for null and then carries on regardless. Logging does not leave the function, so nothing was ruled out. Look for a missing return when a check seems to be ignored.`
    },
    {
      heading: `1.2 Assignments narrow too`,
      level: `intermediate`,
      paragraphs: [
        `Conditions are not the only source of information. Assign a value to a variable whose declared type is a union and the checker narrows to the part of the union that fits the value. Assign again and the narrowing starts over from the declared type.`,
        `That is why a variable annotated string | string[] can be treated as an array directly after you put one into it, with no check at all.`
      ],
      analogy: `A lunch box may hold anything. Right after you have put a sandwich in it, you know what is inside without opening the lid. Hand it to someone else to refill and you have to look again.`,
      wrongCode: `let filter: string | string[] = "red";
filter = ["red", "blue"];
console.log(filter.toUpperCase());`,
      compilerError: `index.ts(3,20): error TS2339: Property 'toUpperCase' does not exist on type 'string[]'.`,
      code: `let filter: string | string[] = "red";
console.log(filter.toUpperCase());

filter = [filter, "blue"];
console.log(filter.length, filter.join("+"));`,
      compilerResult: `No errors.`,
      output: `RED
2 red+blue`,
      note: `The declared type sets the limit. Assigning a number to filter would be an error whatever it had been narrowed to at that moment.`
    }
  ]
};

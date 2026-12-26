import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Initialisation and use before assignment`,
  level: `beginner`,
  paragraphs: [
    `Between the moment a block starts and the moment a let or const line runs, the variable exists but may not be touched. Reading it in that gap throws a ReferenceError. The gap is known as the temporal dead zone, and TypeScript reports the obvious cases as TS2448.`,
    `A second rule belongs to TypeScript alone. If you declare let without a value and give it a type that excludes undefined, the compiler follows every path through the function and demands that each one assigns before the first read. This is definite assignment analysis. It replaces a run-time surprise with TS2454 at the exact line.`,
    `Together they give you a simple promise: when a variable is typed as string and the code compiles, you will not read undefined from it by accident in straight-line code.`
  ],
  analogy: `A theatre seat is numbered long before the show. Until somebody sits there, asking "who is in row C, seat 4?" has no answer, and the usher will not make one up.`,
  wrongCode: `function platformFor(train: string): string {
  let platform: number;
  if (train.startsWith("IC")) {
    platform = 1;
  } else if (train.startsWith("RE")) {
    platform = 6;
  }
  return \`platform \${platform}\`;
}`,
  compilerError: `index.ts(8,22): error TS2454: Variable 'platform' is used before being assigned.`,
  code: `function platformFor(train: string): string {
  let platform: number;
  if (train.startsWith("IC")) {
    platform = 1;
  } else if (train.startsWith("RE")) {
    platform = 6;
  } else {
    platform = 9;
  }
  return \`\${train}: platform \${platform}\`;
}

console.log(platformFor("IC 204"));
console.log(platformFor("S 3"));`,
  compilerResult: `No errors. Every branch assigns platform, so the read in the return statement is accepted.`,
  output: `IC 204: platform 1
S 3: platform 9`,
  note: `The error is a question: what should happen for the S-train? Answer it with a real branch. Writing let platform = 0 to silence the compiler only hides the hole.`,
  mistakes: [
    `Giving a dummy first value such as "" or 0 to get rid of TS2454. The compiler can no longer tell you which path you forgot.`,
    `Adding | undefined to the type for the same reason. Now every later use needs a check.`
  ],
  edgeCases: [
    `The analysis stops at function boundaries. A read inside a callback is not reported, although the callback might run before the assignment.`
  ],
  subsections: [
    {
      heading: `3.1 The temporal dead zone in practice`,
      level: `intermediate`,
      paragraphs: [
        `Reading a const above its declaration in the same block is easy to spot, and the compiler does. The sneaky version hides behind a function call. A function may mention a variable declared further down, which is fine as long as nobody calls it too early.`,
        `TypeScript cannot know when a function will be called, so it lets this through. The crash then comes from Node: Cannot access 'fees' before initialization. The cure is order. Put the data first, then the functions, then the calls.`
      ],
      analogy: `The recipe says "add the sauce from step 5" in step 2. On paper it reads well. At the stove you are standing there with an empty pan.`,
      wrongCode: `function membershipFee(kind: "adult" | "junior"): number {
  return fees[kind];
}

console.log("Asking for the fee...");
console.log(membershipFee("adult"));

const fees = { adult: 32, junior: 12 };`,
      compilerError: `No compiler error. At runtime:
Asking for the fee...
ReferenceError: Cannot access 'fees' before initialization`,
      code: `const fees = { adult: 32, junior: 12 };

function membershipFee(kind: "adult" | "junior"): number {
  return fees[kind];
}

console.log("adult:", membershipFee("adult"));
console.log("junior:", membershipFee("junior"));`,
      compilerResult: `No errors.`,
      output: `adult: 32
junior: 12`,
      note: `Circular imports between two modules produce the same message for the same reason: one file runs before the other has finished setting up its constants.`
    },
    {
      heading: `3.2 Turning a let into a const expression`,
      level: `intermediate`,
      paragraphs: [
        `A let that receives its value in one of several branches is often a const in disguise. A conditional expression handles two outcomes, a lookup object handles many, and a small function handles the rest. All three give you a const at the end, with no moment in which the variable is empty.`,
        `The version with a lookup has another advantage. Add a new day type to the union and the compiler points at the object that lacks it.`
      ],
      analogy: `You can walk through a shop collecting items one by one, or hand over a list and receive a finished bag. With the bag there is no half-packed state to worry about.`,
      wrongCode: `type DayType = "weekday" | "weekend" | "holiday";

const openingHours: Record<DayType, string> = {
  weekday: "08:00-20:00",
  weekend: "10:00-18:00",
};`,
      compilerError: `index.ts(3,7): error TS2741: Property 'holiday' is missing in type '{ weekday: string; weekend: string; }' but required in type 'Record<DayType, string>'.`,
      code: `type DayType = "weekday" | "weekend" | "holiday";

const openingHours: Record<DayType, string> = {
  weekday: "08:00-20:00",
  weekend: "10:00-18:00",
  holiday: "closed",
};

function sign(day: DayType): string {
  const hours = openingHours[day];
  const colour = hours === "closed" ? "red" : "green";
  return \`\${day}: \${hours} (\${colour} sign)\`;
}

console.log(sign("weekend"));
console.log(sign("holiday"));`,
      compilerResult: `No errors.`,
      output: `weekend: 10:00-18:00 (green sign)
holiday: closed (red sign)`,
      note: `Don't take this to extremes. Three nested conditional expressions are harder to follow than a plain if with a let.`
    }
  ]
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A promise is a value you can hold`,
  level: `beginner`,
  paragraphs: [
    `Promise<number> describes an object that exists now and will deliver a number later, or fail trying. That object is an ordinary value. You can store it, pass it to a function, put it in a Map. What you cannot do is treat it as the number, and that is exactly the mistake the type prevents.`,
    `The type parameter covers success only. There is no second parameter for the error, so Promise<number> says nothing about how the work might fail. What to do about that is the subject of the Error Handling Patterns lesson.`,
    `Calling an async function runs its body straight away, up to the first await. There it pauses, hands the promise to the caller, and the rest runs once the awaited value is ready. The await itself always gives other code a turn, even when the value was available long ago.`
  ],
  analogy: `You drop a coat at the cloakroom and get a numbered tag. The tag is real, you can put it in your pocket or give it to a friend. It just does not keep you warm.`,
  wrongCode: `async function windSpeed(station: string): Promise<number> {
  return station === "summit" ? 62 : 18;
}

const speed = windSpeed("summit");
if (speed > 50) {
  console.log("lift closed");
}`,
  compilerError: `index.ts(6,5): error TS2365: Operator '>' cannot be applied to types 'Promise<number>' and 'number'.`,
  code: `async function windSpeed(station: string): Promise<number> {
  console.log(\`reading \${station}\`);
  await Promise.resolve();
  console.log(\`got \${station}\`);
  return station === "summit" ? 62 : 18;
}

const pending = windSpeed("summit");
console.log("caller continues");

const speed = await pending;
console.log(speed > 50 ? "lift closed" : "lift open");`,
  compilerResult: `No errors.`,
  output: `reading summit
caller continues
got summit
lift closed`,
  note: `Read the log top to bottom. "reading summit" appears before "caller continues", so an async function does not start in the background. It starts right here and leaves at its first await.`,
  mistakes: [
    `Thinking that async makes slow calculations harmless. A loop that crunches numbers for two seconds blocks everything, with or without the keyword in front.`,
    `Annotating the variable as number to make the error go away and then adding as unknown as number. The object is still a promise.`
  ],
  edgeCases: [
    `Awaiting the same promise twice is fine. The work ran once, and both awaits receive the same value.`
  ],
  subsections: [
    {
      heading: `1.1 What the return annotation checks`,
      level: `beginner`,
      paragraphs: [
        `An async function always returns a promise, so its annotation must say Promise<...>. Write : string and the compiler answers with TS1064, including a suggestion for the correct form. Inside the body you return the plain value, and the compiler compares it with the type between the angle brackets.`,
        `Annotating is worth the few characters for exported functions. Leave it out and a forgotten branch simply widens the inferred type to include undefined, and the complaint shows up in some other file. With the annotation it shows up where the branch is missing.`
      ],
      analogy: `A bakery's order slip says "one tray of rolls". If the slip is blank, whatever comes out of the oven counts as correct.`,
      wrongCode: `async function loafCount(day: string): string {
  return day === "Saturday" ? "120" : "80";
}`,
      compilerError: `index.ts(1,40): error TS1064: The return type of an async function or method must be the global Promise<T> type. Did you mean to write 'Promise<string>'?`,
      code: `type Batch = { loaves: number; rye: boolean };

async function planBatch(day: string): Promise<Batch> {
  if (day === "Saturday") {
    return { loaves: 120, rye: true };
  }
  return Promise.resolve({ loaves: 80, rye: false });
}

for (const day of ["Friday", "Saturday"]) {
  const { loaves, rye } = await planBatch(day);
  console.log(\`\${day}: \${loaves}\${rye ? " with rye" : ""}\`);
}`,
      compilerResult: `No errors. Both branches satisfy Promise<Batch>, although one returns a plain object and the other a promise.`,
      output: `Friday: 80
Saturday: 120 with rye`,
      note: `Returning a promise from an async function does not nest it. The outer promise takes over the state of the inner one, at compile time and at run time.`
    },
    {
      heading: `1.2 Where a missing await stays silent`,
      level: `beginner`,
      paragraphs: [
        `Use a promise as if it were its value and you usually get an error: a missing property, a failed comparison, a wrong argument. The trouble starts when the promise lands in a place that accepts anything. A template string is such a place. So is console.log, JSON.stringify, and a line where you ignore the result altogether.`,
        `An ignored result is the worst of them. await saveDraft(text) and saveDraft(text) differ by one word, both compile, and in the second case the following line runs before the save is finished. If the save fails, there is no one left to hear about it. Such a promise is called floating.`
      ],
      analogy: `You ask a colleague to lock the back door and leave through the front. Probably it gets locked. You will find out on Monday.`,
      wrongCode: `const saved: string[] = [];

async function saveDraft(text: string): Promise<string> {
  await Promise.resolve();
  saved.push(text);
  return \`draft \${saved.length}\`;
}

saveDraft("Dear members");
console.log(\`stored: \${saved.length}\`);
console.log(\`label: \${saveDraft("Dear all")}\`);`,
      compilerError: `No compiler error. At runtime:
stored: 0
label: [object Promise]`,
      code: `const saved: string[] = [];

async function saveDraft(text: string): Promise<string> {
  await Promise.resolve();
  saved.push(text);
  return \`draft \${saved.length}\`;
}

await saveDraft("Dear members");
console.log(\`stored: \${saved.length}\`);
console.log(\`label: \${await saveDraft("Dear all")}\`);`,
      compilerResult: `No errors.`,
      output: `stored: 1
label: draft 2`,
      note: `The compiler has no option for this. The rule no-floating-promises from typescript-eslint finds ignored promises, and I would not run an async codebase without it.`
    }
  ]
};

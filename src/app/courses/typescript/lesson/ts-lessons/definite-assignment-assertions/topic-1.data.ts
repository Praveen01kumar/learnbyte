import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. The check that asks for a value first`,
  level: `beginner`,
  paragraphs: [
    `Declare let total: number without a value and read it immediately. JavaScript gives you undefined, although the type says number. To stop the type from lying, TypeScript keeps track of whether each let has been assigned on every path that leads to a read. If one path is missing, it reports TS2454, "used before being assigned".`,
    `The analysis uses the same graph of branches and returns that narrowing uses. It asks a simple question per read: walking back from here, do I always cross an assignment?`,
    `Mostly the message points to a real hole, a forgotten else for example. Look for the hole first. An exclamation mark is the answer only when there is none.`
  ],
  analogy: `Before you pour from a jug, you look whether somebody filled it. "One of us filled it if it was Tuesday" is not good enough when it might be Wednesday.`,
  wrongCode: `function deliveryDay(isExpress: boolean): string {
  let day: string;
  if (isExpress) {
    day = "tomorrow";
  }
  return \`arrives \${day}\`;
}`,
  compilerError: `index.ts(6,21): error TS2454: Variable 'day' is used before being assigned.`,
  code: `function deliveryDay(isExpress: boolean): string {
  let day: string;
  if (isExpress) {
    day = "tomorrow";
  } else {
    day = "on Friday";
  }
  return \`arrives \${day}\`;
}

console.log(deliveryDay(true));
console.log(deliveryDay(false));`,
  compilerResult: `No errors.`,
  output: `arrives tomorrow
arrives on Friday`,
  note: `In short cases the conditional operator with a const is even better: there is no moment in which the variable exists without a value.`,
  mistakes: [
    `Giving the variable a dummy value such as "" to calm the compiler. The hole is still there, now it prints "arrives " and nobody notices.`,
    `Reading the message as "TypeScript wants an initial value". It wants an assignment on every path, wherever that is.`
  ],
  edgeCases: [
    `The check belongs to strictNullChecks. In a project without that option the error never appears, and the undefined goes through.`
  ],
  subsections: [
    {
      heading: `1.1 A type that allows undefined is exempt`,
      level: `beginner`,
      paragraphs: [
        `If the declared type includes undefined, reading early is no contradiction, and the check stays quiet. The variable simply starts out as undefined, and you handle it like every other optional value.`,
        `This gives you an honest alternative whenever "no value yet" is a state that really occurs.`
      ],
      analogy: `A letterbox may be empty, and everybody who opens it is prepared for that. A jug on the breakfast table is supposed to have something in it.`,
      wrongCode: `let nickname: string;
console.log(nickname);`,
      compilerError: `index.ts(2,13): error TS2454: Variable 'nickname' is used before being assigned.`,
      code: `let nickname: string | undefined;
console.log(nickname ?? "no nickname yet");

nickname = "Pepper";
console.log(nickname.length);`,
      compilerResult: `No errors.`,
      output: `no nickname yet
6`,
      note: `After the assignment the undefined is gone from the type at that point, so you do not have to test again.`
    },
    {
      heading: `1.2 Paths through try and catch`,
      level: `intermediate`,
      paragraphs: [
        `Error handling is where the check surprises people. An assignment within a try block may not happen, as the line before it, or the right side itself, can throw. If the catch block carries on normally, the code behind it has a path without a value.`,
        `Either assign in the catch as well, leave the function there, or move the reading into the try.`
      ],
      analogy: `You intended to buy bread, but the shop was closed. Coming home and slicing the bread anyway is the step that fails. Buy crackers, or do not lay the table.`,
      wrongCode: `let port: number;
try {
  port = Number(JSON.parse('{"port":8080}').port);
} catch {
  console.log("bad config");
}
console.log(port + 1);`,
      compilerError: `index.ts(7,13): error TS2454: Variable 'port' is used before being assigned.`,
      code: `function readPort(text: string): number {
  let port: number;
  try {
    port = Number(JSON.parse(text).port);
  } catch {
    port = 3000;
  }
  return port;
}

console.log(readPort('{"port":8080}'));
console.log(readPort("{oops"));`,
      compilerResult: `No errors.`,
      output: `8080
3000`,
      note: `JSON.parse returns any, which is why reading port compiles here. In real code validate the parsed value.`
    }
  ]
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Scope: where a name can be seen`,
  level: `beginner`,
  paragraphs: [
    `Scope is the region of code in which a name means something. For let and const that region is the nearest pair of curly braces: a function body, an if branch, a loop, even a bare block you add yourself. Outside those braces the name does not exist.`,
    `When the compiler meets a name, it looks in the current block, then in the block around it, and so on outwards until it reaches the module and finally the globals. The first match wins. JavaScript engines follow the same path at runtime, so what the checker resolves is what your program will use.`,
    `Small scopes are a gift to whoever maintains the code. A variable that lives for six lines can only be wrong in six places.`
  ],
  analogy: `In a hospital, "the patient in bed 2" means one person on ward A and another on ward B. Say it in the corridor and nobody knows whom you mean.`,
  wrongCode: `function ticketPrice(age: number): string {
  if (age < 12) {
    const discount = 50;
  }
  return \`discount: \${discount}%\`;
}`,
  compilerError: `index.ts(5,23): error TS2304: Cannot find name 'discount'.`,
  code: `function ticketPrice(age: number): string {
  let discount = 0;
  if (age < 12) {
    discount = 50;
  } else if (age > 65) {
    discount = 30;
  }
  return \`age \${age}, discount \${discount}%\`;
}

console.log(ticketPrice(8));
console.log(ticketPrice(40));
console.log(ticketPrice(70));`,
  compilerResult: `No errors.`,
  output: `age 8, discount 50%
age 40, discount 0%
age 70, discount 30%`,
  note: `If you need a value after the block, declare it before the block. Better still, move the choice into a small function that returns the value, and the let disappears.`,
  mistakes: [
    `Declaring all variables at the top of a function out of old habit. Declare each one where it first gets a real value.`,
    `Expecting a variable from a try block to be visible in catch or finally. Each of the three has its own braces.`
  ],
  edgeCases: [
    `The cases of a switch share a single block. Two cases that both declare const message collide, unless you put braces around each case.`
  ],
  subsections: [
    {
      heading: `2.1 Why var causes trouble`,
      level: `beginner`,
      paragraphs: [
        `var ignores blocks. Its scope is the whole surrounding function, and the declaration is moved to the top of that function before any code runs, with the value undefined until the assignment is reached. This is called hoisting. The name leaks out of ifs and loops, and you may even declare it twice without an objection from JavaScript.`,
        `TypeScript understands var perfectly well, and it warns where it can. Declaring the same var twice with different types gives TS2403. Still, there is no situation in new code where var is the better choice.`
      ],
      analogy: `Somebody opens a tin of paint in the bathroom, and because the house has no doors, the bedroom smells of it too.`,
      wrongCode: `var seat = 14;
if (seat > 10) {
  var seat = "row B";
}
console.log(seat);`,
      compilerError: `index.ts(3,7): error TS2403: Subsequent variable declarations must have the same type.  Variable 'seat' must be of type 'number', but here has type 'string'.`,
      code: `function findRow(seat: number): string {
  for (var row = 1; row <= 3; row++) {
    if (seat <= row * 10) break;
  }
  return \`seat \${seat} is in row \${row}\`;
}

function findRowBlockScoped(seat: number): string {
  const row = Math.ceil(seat / 10);
  return \`seat \${seat} is in row \${row}\`;
}

console.log(findRow(14));
console.log(findRowBlockScoped(27));`,
      compilerResult: `No errors.`,
      output: `seat 14 is in row 2
seat 27 is in row 3`,
      note: `The first function works only because row leaks out of the loop. You will meet this pattern in old code. Rewrite it when you touch it, and check what happens when the loop never breaks.`
    },
    {
      heading: `2.2 Shadowing: the same name twice`,
      level: `beginner`,
      paragraphs: [
        `An inner block may reuse a name from an outer one. The inner variable then covers the outer one until the block ends. That is legal, and now and then it is what you want, for example with short parameter names in nested callbacks.`,
        `It turns nasty when you meant to assign and wrote a new declaration by accident. The program compiles, the inner variable gets the value and vanishes at the closing brace, and the outer one never changed. The compiler sees two valid variables and has nothing to complain about.`
      ],
      analogy: `Two colleagues are called Ana. In a meeting with only one of them, "Ana" is clear. Forward the minutes to the whole company and somebody else gets the task.`,
      wrongCode: `let status = "waiting";

function finishUpload(ok: boolean): void {
  if (ok) {
    let status = "stored";
  }
}

finishUpload(true);
console.log("expected stored, got", status);`,
      compilerError: `No compiler error. At runtime:
expected stored, got waiting`,
      code: `let uploadStatus = "waiting";

function finishUpload(ok: boolean): void {
  uploadStatus = ok ? "stored" : "failed";
}

finishUpload(true);
console.log("upload:", uploadStatus);
finishUpload(false);
console.log("upload:", uploadStatus);`,
      compilerResult: `No errors.`,
      output: `upload: stored
upload: failed`,
      note: `The option noUnusedLocals catches many of these, since the accidental inner variable is never read. typescript-eslint also has a no-shadow rule if your team wants to forbid it outright.`
    }
  ]
};

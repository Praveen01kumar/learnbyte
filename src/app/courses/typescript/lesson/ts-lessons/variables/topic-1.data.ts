import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Declaring variables with let and const`,
  level: `beginner`,
  paragraphs: [
    `A declaration does two things. It creates a name, called a binding, and it ties that name to a value. With const the tie is permanent. With let you may tie the name to another value later. That is the entire difference at runtime.`,
    `Start with const every time and switch to let when you discover you need to reassign. In most code you will be surprised how rarely that happens. Totals in loops, counters and "current item" variables are the usual cases. Someone reading your function then learns something from the keyword alone: this one moves, those others stay put.`,
    `The compiler enforces the rule before the program runs. JavaScript itself would throw a TypeError when it reached the assignment, which may be on a path nobody tested.`
  ],
  analogy: `On a ferry timetable the name of the harbour is painted on the board, and the departure time is written in chalk. You can tell at a glance which one to check again tomorrow.`,
  wrongCode: `const harbour = "Split";
let nextFerry = "09:15";

nextFerry = "10:40";
harbour = "Hvar";`,
  compilerError: `index.ts(5,1): error TS2588: Cannot assign to 'harbour' because it is a constant.`,
  code: `const harbour = "Split";
let nextFerry = "09:15";

console.log(\`\${harbour}: \${nextFerry}\`);
nextFerry = "10:40";
console.log(\`\${harbour}: \${nextFerry}\`);`,
  compilerResult: `No errors.`,
  output: `Split: 09:15
Split: 10:40`,
  note: `One declaration per line. Writing let a = 1, b = 2 saves four characters and makes every later diff harder to read.`,
  mistakes: [
    `Declaring everything with let "in case it changes". The reader has to scan the whole function to find out that it never does.`,
    `Writing const without a value and planning to fill it in later. A const must be initialised in the declaration, otherwise you get TS1155.`
  ],
  edgeCases: [
    `Assigning without declaring, as in total = 5, created a global variable in old sloppy-mode scripts. TypeScript reports an unknown name, and strict mode makes it a ReferenceError anyway.`
  ],
  subsections: [
    {
      heading: `1.1 const protects the name, not the contents`,
      level: `beginner`,
      paragraphs: [
        `This misunderstanding is so common that it deserves its own heading. A const array can still grow, and a const object can still have its properties changed. The binding is fixed. The thing it points to is an ordinary mutable value.`,
        `If the contents should stay as they are, say so in the type. A readonly array type removes push and sort from what you can call, and the compiler then guards the inside as well.`
      ],
      analogy: `Your address does not change when you repaint the living room. The house at that address is still the same house, with different walls.`,
      wrongCode: `const crew: readonly string[] = ["Mirela", "Jonas"];
crew.push("Tariq");`,
      compilerError: `index.ts(2,6): error TS2339: Property 'push' does not exist on type 'readonly string[]'.`,
      code: `const crew = ["Mirela", "Jonas"];
crew.push("Tariq");
console.log(crew.length, "on board");

const locker = { number: 12, open: false };
locker.open = true;
console.log(\`Locker \${locker.number} open: \${locker.open}\`);`,
      compilerResult: `No errors.`,
      output: `3 on board
Locker 12 open: true`,
      note: `When you see const settings = {...} in a review, do not assume the settings are immutable. Look at the type.`
    },
    {
      heading: `1.2 The type a variable gets, and keeps`,
      level: `beginner`,
      paragraphs: [
        `A variable gets its type once, at the declaration, either from an annotation or from the first value. Later assignments must fit that type. Plain JavaScript lets a name hold a number on line 3 and a string on line 9. TypeScript treats that as a mistake, and it usually is one.`,
        `Need several kinds of value on purpose? Say it with a union. Need the converted version of something? Give it a second name. The code gets clearer both times.`
      ],
      analogy: `A drawer labelled "cutlery" can hold different forks over the years. The day somebody puts receipts in it, the label has stopped being useful.`,
      wrongCode: `let parcelWeight = "4.2";
parcelWeight = Number(parcelWeight);`,
      compilerError: `index.ts(2,1): error TS2322: Type 'number' is not assignable to type 'string'.`,
      code: `const weightText = "4.2";
const weightKg = Number(weightText);

let deliverySlot: string | null = null;
console.log("Slot:", deliverySlot ?? "not chosen");

deliverySlot = "14:00-16:00";
console.log(\`\${weightKg} kg arrives \${deliverySlot}\`);`,
      compilerResult: `No errors.`,
      output: `Slot: not chosen
4.2 kg arrives 14:00-16:00`,
      note: `Annotate a let when its first value does not show the full range. let deliverySlot = null alone tells a reader nothing about what comes next.`
    }
  ]
};

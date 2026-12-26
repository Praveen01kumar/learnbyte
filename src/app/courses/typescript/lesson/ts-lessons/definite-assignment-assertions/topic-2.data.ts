import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. The assertion on a variable`,
  level: `intermediate`,
  paragraphs: [
    `Put an exclamation mark between the name and the colon: let score!: number. From then on the compiler treats the variable as assigned at every read. Not after the next assignment, but everywhere, starting at the next line.`,
    `The usual reason is an assignment within another function. The compiler does not look into functions to see what they do to outer variables, since it cannot know in general when or whether they are called. You can. If the call stands two lines above the read, you know more than it does, and the assertion passes that knowledge on.`,
    `Nothing else changes. The type is still number, wrong assignments are still errors, and no code is added.`
  ],
  analogy: `The waiter says "your table is ready" without looking, because he saw a colleague lay it. In most cases he is right. If the colleague was called away, you sit down in front of an empty table.`,
  wrongCode: `let score: number;

function readScoreSheet(): void {
  score = 88;
}

readScoreSheet();
console.log(score + 1);`,
  compilerError: `index.ts(8,13): error TS2454: Variable 'score' is used before being assigned.`,
  code: `let score!: number;

function readScoreSheet(): void {
  score = 88;
}

readScoreSheet();
console.log(score + 1);`,
  compilerResult: `No errors.`,
  emittedJs: `let score;
function readScoreSheet() {
    score = 88;
}
readScoreSheet();
console.log(score + 1);`,
  output: `89`,
  note: `The emitted JavaScript contains let score; and nothing more. The mark leaves no trace, and no check either.`,
  mistakes: [
    `Reading the mark as "this is not null". It says "assigned", and only for the declaration. Null or undefined in the type stay there.`,
    `Leaving the assertion in place after the code has been reorganised and the helper is gone. Nobody will warn you.`
  ],
  edgeCases: [
    `If the read stands inside a function as well, the compiler assumes that the variable has been assigned and reports nothing, with or without the mark.`
  ],
  subsections: [
    {
      heading: `2.1 When the promise is broken`,
      level: `intermediate`,
      paragraphs: [
        `With the assertion in place you are on your own. Take away the call, or change the order, and the program compiles as before. The value is undefined while the type claims number, and the failure shows up wherever somebody first uses it.`,
        `With numbers it is worse than a crash. undefined plus one is NaN, and NaN travels a long way before anybody looks.`
      ],
      analogy: `A signature on a delivery note says that the goods arrived. If they did not, the paper is still in the file, and the gap shows only when somebody opens the shelf.`,
      wrongCode: `let distance!: number;

function measure(): void {
  distance = 120;
}

console.log("fuel for the trip:", distance * 0.07);
measure();`,
      compilerError: `No compiler error. At runtime:
fuel for the trip: NaN`,
      code: `function measureRoute(): number {
  return 120;
}

const distance = measureRoute();
console.log("fuel for the trip:", (distance * 0.07).toFixed(1));`,
      compilerResult: `No errors.`,
      output: `fuel for the trip: 8.4`,
      note: `The second version shows the better answer in most cases: let the helper return the value. Then there is no variable to make promises about.`
    },
    {
      heading: `2.2 Where the mark is allowed`,
      level: `beginner`,
      paragraphs: [
        `The syntax has a few strict rules, and each has its own error. The declaration must have a type, otherwise there would be nothing to assert about. It must not have an initial value, since a value makes the promise pointless. A const always needs its value at once and can never use it.`,
        `You will see these messages mainly after refactoring, when an initial value was added and the mark stayed behind.`
      ],
      analogy: `"I promise to bring the cake later" makes sense. Saying it while you put the cake on the table makes people look at you strangely.`,
      wrongCode: `let speed!;
let gear!: number = 3;
const plate!: string;`,
      compilerError: `index.ts(1,10): error TS1264: Declarations with definite assignment assertions must also have type annotations.
index.ts(2,9): error TS1263: Declarations with initializers cannot also have definite assignment assertions.
index.ts(3,7): error TS1155: 'const' declarations must be initialized.`,
      code: `let gear!: number;
let gearNames!: readonly string[];

function loadGearbox(): void {
  gearNames = ["low", "high"];
  gear = 1;
}

loadGearbox();
console.log(gearNames[gear]);`,
      compilerResult: `No errors.`,
      output: `high`,
      note: `In declaration files and after the keyword declare the mark is not allowed either, because such a declaration already says that the value comes from elsewhere.`
    }
  ]
};

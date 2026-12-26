import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What TypeScript adds to JavaScript`,
  level: `beginner`,
  paragraphs: [
    `Every valid piece of JavaScript syntax is also TypeScript syntax. You could rename a .js file to .ts and the compiler would parse it. What TypeScript adds is a layer of descriptions, called types, that say what kind of value a variable, parameter or return value holds. The compiler, a program named tsc, uses those descriptions to look for contradictions.`,
    `Think about how you read JavaScript written by someone else. You see a parameter named weight and start guessing. Kilograms or pounds? Number or string from an input box? You open three other files to find out. In TypeScript the answer sits next to the name, and unlike a comment it cannot go stale, because the compiler complains as soon as the code and the description disagree.`,
    `Internally tsc turns your source into a tree, works out a type for every expression in that tree, and compares types wherever a value flows from one place to another: assignments, arguments, return statements. Each mismatch becomes a diagnostic with a number, a file, a line and a column.`
  ],
  analogy: `A pharmacy label says "one tablet, twice a day". The tablet works the same without the label. The label is there so that the person handling it notices when something is wrong before anyone swallows anything.`,
  wrongCode: `function shippingCost(weightKg: number): number {
  return 4 + weightKg * 1.5;
}

console.log(shippingCost("12"));`,
  compilerError: `index.ts(5,26): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
  code: `function shippingCost(weightKg: number): number {
  return 4 + weightKg * 1.5;
}

const fromForm = "12";
console.log(shippingCost(Number(fromForm)));
console.log(shippingCost(0.5));`,
  compilerResult: `No errors.`,
  output: `22
4.75`,
  note: `Read the message from right to left when you are new: "parameter of type 'number'" is what the function wants, "argument of type 'string'" is what you gave it. Most early errors are this one sentence with different names.`,
  mistakes: [
    `Believing TypeScript is a separate language with its own runtime. Node and browsers run the JavaScript that comes out, and Node 20 cannot execute a .ts file by itself.`,
    `Treating a type annotation as a conversion. Writing weightKg: number does not turn "12" into 12. You still call Number() yourself.`
  ],
  edgeCases: [
    `Correct syntax is not the same as passing the checks. A renamed .js file parses, but under strict settings you will usually see errors about untyped parameters first.`
  ],
  subsections: [
    {
      heading: `1.1 Annotations and the types TypeScript works out alone`,
      level: `beginner`,
      paragraphs: [
        `You write an annotation as a colon followed by a type. The surprise for newcomers is how rarely you need one. When a variable gets a value on the same line, TypeScript infers its type from that value, and the variable keeps it for life. Function parameters are the main place where you do have to write something, because nothing on that line says what callers will pass.`,
        `Inference is not a weaker kind of checking. An inferred number is guarded just as strictly as one you spelled out.`
      ],
      analogy: `When a colleague puts a mug of coffee on your desk you do not need a sign saying "coffee". A sealed envelope is different: somebody has to write on it what is inside.`,
      wrongCode: `let seatsLeft = 40;
seatsLeft = "sold out";`,
      compilerError: `index.ts(2,1): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `let seatsLeft = 40;
const eventName = "Open Air Cinema";

function book(seats: number, wanted: number): number {
  return Math.max(seats - wanted, 0);
}

seatsLeft = book(seatsLeft, 3);
console.log(eventName, seatsLeft);`,
      compilerResult: `No errors. seatsLeft is inferred as number and the call checks against the annotated parameters.`,
      output: `Open Air Cinema 37`,
      note: `Annotate parameters, let locals be inferred, and add return types to functions other files will use. That habit covers most code you will write this year.`
    },
    {
      heading: `1.2 Editor help you get for free`,
      level: `beginner`,
      paragraphs: [
        `The compiler ships with a language service, the same checker running in the background of VS Code and other editors. It powers autocomplete, jump to definition, rename across files, and the red underlines. Because it knows the shape of an object, it can list the properties as you type the dot, and it can suggest the name you probably meant.`,
        `That last trick shows up in tsc output too. Misspell a property and the message often includes "Did you mean", which is a small thing until you remember how plain JavaScript handles the same typo: it gives you undefined and carries on.`
      ],
      analogy: `A librarian who knows the whole catalogue will say "we have no Dickins, do you mean Dickens?" A vending machine just stays silent when you press the wrong button.`,
      wrongCode: `const booking = { guest: "Tomas", roomNumber: 214 };
console.log(booking.roomNumbr);`,
      compilerError: `index.ts(2,21): error TS2551: Property 'roomNumbr' does not exist on type '{ guest: string; roomNumber: number; }'. Did you mean 'roomNumber'?`,
      code: `const booking = { guest: "Tomas", roomNumber: 214 };

const { guest, roomNumber } = booking;
console.log(\`\${guest} is in room \${roomNumber}\`);`,
      compilerResult: `No errors.`,
      output: `Tomas is in room 214`,
      note: `If your editor shows no errors at all, not even on nonsense, check that the file ends in .ts and that the bottom bar of VS Code says TypeScript.`
    }
  ]
};

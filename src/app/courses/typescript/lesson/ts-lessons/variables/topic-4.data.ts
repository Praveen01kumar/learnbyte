import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Destructuring into typed variables`,
  level: `intermediate`,
  paragraphs: [
    `Destructuring declares several variables from one object or array in a single statement. Each new name gets the type of the property or element it came from, so you rarely write a type at all. It is still a declaration: const or let in front applies to every name in the pattern.`,
    `The syntax for renaming catches people who come from annotations. Inside an object pattern a colon means "store it under this name", not "it has this type". If you do want an annotation, it goes after the whole pattern and describes the whole object.`
  ],
  analogy: `You come home with one shopping bag and put milk in the fridge, bread in the box and stamps in the drawer. One bag, three places, one trip.`,
  wrongCode: `const booking = { cabin: "B7", nights: 3 };
const { cabin: string, nights: number } = booking;

console.log(cabin, nights);`,
  compilerError: `index.ts(4,13): error TS2304: Cannot find name 'cabin'.
index.ts(4,20): error TS2304: Cannot find name 'nights'.`,
  code: `interface Booking {
  cabin: string;
  nights: number;
}

const booking: Booking = { cabin: "B7", nights: 3 };
const { cabin, nights: nightCount }: Booking = booking;

console.log(\`Cabin \${cabin} for \${nightCount} nights\`);`,
  compilerResult: `No errors.`,
  output: `Cabin B7 for 3 nights`,
  note: `The wrong version creates two variables called string and number. The error message then complains about cabin, which looks unrelated until you have seen this once.`,
  mistakes: [
    `Destructuring a value that may be undefined. The compiler refuses, and at runtime it would be a TypeError. Check first, or add a fallback such as ?? {} with matching defaults.`,
    `Pulling ten properties out of an object at the top of a function. Readers lose track of where the names came from. Keep order.total when the origin matters.`
  ],
  edgeCases: [
    `Destructuring copies references. If the property holds an array, the new variable and the object share it, and a push through one is visible through the other.`
  ],
  subsections: [
    {
      heading: `4.1 Defaults and rest in object patterns`,
      level: `beginner`,
      paragraphs: [
        `A default inside the pattern is used when the property is undefined, and the compiler removes undefined from the variable's type accordingly. So an optional number becomes a plain number, ready for arithmetic. null does not trigger the default, which matters with data from databases.`,
        `Three dots collect everything you have not named yet into a new object. Its type is computed too: the original without the properties you took out.`
      ],
      analogy: `At the airport you hand in the big suitcase, take out your passport, and everything else stays in the hand luggage. If you forgot a pen, the airline lends you one.`,
      code: `interface PrintJob {
  file: string;
  copies?: number;
  colour?: boolean;
  duplex: boolean;
}

function describeJob(job: PrintJob): string {
  const { file, copies = 1, ...options } = job;
  const extras = Object.keys(options).join("+");
  return \`\${file} x\${copies.toFixed(0)} [\${extras}]\`;
}

console.log(describeJob({ file: "map.pdf", duplex: true }));
console.log(describeJob({ file: "menu.pdf", copies: 40, colour: true, duplex: false }));`,
      compilerResult: `No errors.`,
      output: `map.pdf x1 [duplex]
menu.pdf x40 [colour+duplex]`,
      note: `Rest makes a shallow copy with fewer keys. That is a tidy way to drop one property before logging or sending an object.`
    },
    {
      heading: `4.2 Arrays, tuples and swapping values`,
      level: `intermediate`,
      paragraphs: [
        `Array patterns go by position. You can skip an element with an empty slot, collect the remainder, and swap two variables without a helper. For a tuple, a type with a fixed number of positions, every name gets precisely the type of its slot, and asking for one too many is an error.`,
        `For an ordinary array the compiler assumes that the element is there. Destructure an empty array and you hold undefined in a variable typed as string. A default value closes that gap cheaply.`
      ],
      analogy: `In a relay, runner one hands over to runner two because of the order they stand in, not because of their names. If the third runner has not shown up, the baton falls to the ground.`,
      wrongCode: `const reading: [string, number] = ["pressure", 1013];
const [sensor, value, unit] = reading;`,
      compilerError: `index.ts(2,23): error TS2493: Tuple type '[string, number]' of length '2' has no element at index '2'.`,
      code: `const reading: [string, number] = ["pressure", 1013];
const [sensor, value] = reading;
console.log(sensor, value + 2);

let first = "Oslo";
let second = "Bergen";
[first, second] = [second, first];
console.log(first, "then", second);

const queue: string[] = [];
const [next = "nobody", ...others] = queue;
console.log(next, others.length);`,
      compilerResult: `No errors.`,
      output: `pressure 1015
Bergen then Oslo
nobody 0`,
      note: `A swap line starts with a bracket. If you leave out semicolons, JavaScript glues it to the line above and you get a baffling error. It is one of the few places where the semicolon is not optional.`
    }
  ]
};

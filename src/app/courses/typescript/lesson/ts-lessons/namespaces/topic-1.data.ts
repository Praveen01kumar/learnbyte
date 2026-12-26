import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A named container for related code`,
  level: `beginner`,
  paragraphs: [
    `Write the keyword namespace, a name, and a block. Everything declared inside belongs to that block and does not leak out. Put export in front of a declaration and it becomes reachable from outside, as a member after a dot.`,
    `The benefit is one name instead of many. Four helper functions called open, close, reset and print are dangerous guests in a shared scope, because somebody else will want those words as well. Behind a single container they can keep their short names.`,
    `Under the hood the checker creates one symbol for the container and gives it a table of exports. When you write a dotted access, it looks up that table much as it would look up a property on an object. There is a good reason for that: at runtime, an object is what you have.`
  ],
  analogy: `A toolbox with a name on the lid. Everybody in the workshop may own a hammer, but "the hammer in the plumbing box" is only one hammer.`,
  wrongCode: `namespace ParkingMeter {
  const centsPerMinute = 4;

  function price(minutes: number): number {
    return minutes * centsPerMinute;
  }
}

console.log(ParkingMeter.price(30));`,
  compilerError: `index.ts(9,26): error TS2339: Property 'price' does not exist on type 'typeof ParkingMeter'.`,
  code: `namespace ParkingMeter {
  const centsPerMinute = 4;

  export function price(minutes: number): number {
    return minutes * centsPerMinute;
  }

  export function receipt(plate: string, minutes: number): string {
    return \`\${plate}: \${(price(minutes) / 100).toFixed(2)} EUR\`;
  }
}

console.log(ParkingMeter.price(30));
console.log(ParkingMeter.receipt("KA-512", 90));`,
  compilerResult: `No errors. Inside the block, receipt calls price without a prefix. Outside, the prefix is required.`,
  output: `120
KA-512: 3.60 EUR`,
  note: `Name a namespace like a class, in PascalCase. You read it as a noun in front of every dot, so keep it short.`,
  mistakes: [
    `Forgetting export and then blaming the import setup. A missing export is the usual reason for "does not exist on type 'typeof ...'" messages around namespaces.`,
    `Treating a namespace as something you can create instances of. There is one object per namespace. If you need several with separate state, write a class.`
  ],
  edgeCases: [
    `A namespace can only appear at the top level of a file or inside another namespace. You cannot declare one inside a function body.`
  ],
  subsections: [
    {
      heading: `1.1 Visible members and hidden ones`,
      level: `beginner`,
      paragraphs: [
        `Anything without export stays private to the block. This is stronger than the private keyword in a class, which is only checked at compile time. A non-exported constant in a namespace becomes a local variable of a function, so no outside code can reach it at runtime either.`,
        `That makes a namespace a decent place to keep a piece of state together with the only functions allowed to change it.`
      ],
      analogy: `At a pharmacy counter you may ask for anything on the display. The stockroom behind the curtain exists, the staff walk in and out of it, but customers have no door to it.`,
      wrongCode: `namespace TicketDispenser {
  let lastNumber = 0;

  export function take(): number {
    lastNumber += 1;
    return lastNumber;
  }
}

TicketDispenser.lastNumber = 500;`,
      compilerError: `index.ts(10,17): error TS2339: Property 'lastNumber' does not exist on type 'typeof TicketDispenser'.`,
      code: `namespace TicketDispenser {
  let lastNumber = 0;

  export function take(): number {
    lastNumber += 1;
    return lastNumber;
  }
}

TicketDispenser.take();
TicketDispenser.take();
console.log("your number is", TicketDispenser.take());
console.log(Object.keys(TicketDispenser));`,
      compilerResult: `No errors.`,
      output: `your number is 3
[ 'take' ]`,
      note: `The printed key list proves the point: only take is on the object. The counter lives in a closure.`
    },
    {
      heading: `1.2 Types can live inside as well`,
      level: `beginner`,
      paragraphs: [
        `Interfaces, type aliases, classes and enums may be exported from a namespace next to functions. You then refer to them with the same dotted name, in type positions as well as in expressions.`,
        `People liked this for grouping a function with the types of its arguments. The name TideTable.Entry tells a reader more than a bare Entry, and it does not collide with the twelve other Entry types in the project.`
      ],
      analogy: `Say "the bridge" in a dentist's office, in an orchestra and in a harbour, and three different things come to mind. The room you are standing in completes the word.`,
      wrongCode: `namespace TideTable {
  export interface Entry {
    time: string;
    metres: number;
  }
}

const morning: Entry = { time: "06:12", metres: 3.4 };`,
      compilerError: `index.ts(8,16): error TS2304: Cannot find name 'Entry'.`,
      code: `namespace TideTable {
  export interface Entry {
    time: string;
    metres: number;
  }

  export function highest(entries: Entry[]): Entry {
    return entries.reduce((best, entry) => (entry.metres > best.metres ? entry : best));
  }
}

const today: TideTable.Entry[] = [
  { time: "06:12", metres: 3.4 },
  { time: "18:40", metres: 3.9 },
];
console.log(TideTable.highest(today).time);`,
      compilerResult: `No errors.`,
      output: `18:40`,
      note: `Without the prefix the compiler cannot find the name. Editors may offer an import for an unrelated type with the same name, so read the suggestion before you accept it.`
    }
  ]
};

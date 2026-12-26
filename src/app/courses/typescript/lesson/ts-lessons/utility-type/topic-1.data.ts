import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What a utility type is`,
  level: `beginner`,
  paragraphs: [
    `Think of a utility type as a function that runs at compile time. A normal function takes values and returns a value. A utility type takes types between angle brackets and gives you a type back. Partial<Plant> is a call: Partial is the function, Plant is the argument, and the result is an object type with the same properties, each one optional.`,
    `There is nothing to import. The definitions live in lib.es5.d.ts, a file that comes with the compiler and is loaded into every project. Hold Ctrl or Cmd and click on Partial in your editor and you land on the source, which is a single line of ordinary TypeScript. No magic, with a few exceptions we get to later.`,
    `The original type is never modified. Partial<Plant> does not loosen Plant, just as calling toUpperCase does not change the string you called it on. You usually give the result a name with a type alias, or use it directly in a parameter.`
  ],
  analogy: `A photocopier has buttons for "reduce to half size" and "black and white". You put the original on the glass, press a button, and a changed copy comes out. The original is still lying on the glass.`,
  wrongCode: `interface Plant {
  latinName: string;
  heightCm: number;
  evergreen: boolean;
}

const seedling: Plant = { latinName: "Acer campestre" };`,
  compilerError: `index.ts(7,7): error TS2739: Type '{ latinName: string; }' is missing the following properties from type 'Plant': heightCm, evergreen`,
  code: `interface Plant {
  latinName: string;
  heightCm: number;
  evergreen: boolean;
}

function correct(plant: Plant, changes: Partial<Plant>): Plant {
  return { ...plant, ...changes };
}

const maple: Plant = { latinName: "Acer campestre", heightCm: 40, evergreen: false };
console.log(correct(maple, { heightCm: 55 }));
console.log(maple.heightCm);`,
  compilerResult: `No errors. changes accepts any subset of the Plant properties, and Plant itself still requires all three.`,
  output: `{ latinName: 'Acer campestre', heightCm: 55, evergreen: false }
40`,
  note: `If you hover over an alias and only see its name, assign it to a variable and make a mistake on purpose. The error message often spells out the full shape.`,
  mistakes: [
    `Expecting a utility type to change a value. Partial<Plant> removes nothing from an object and fills in nothing either. It only describes.`,
    `Writing Partial<plant> with the name of a variable. Utilities take types, so for a value you need Partial<typeof plant>.`
  ],
  edgeCases: [
    `Utility types are erased like every other type. They add no bytes to your JavaScript and take no time when it runs.`
  ],
  subsections: [
    {
      heading: `1.1 One source type, several views`,
      level: `beginner`,
      paragraphs: [
        `The best argument for utilities is what happens on the day a field changes. Suppose you rename priceCents to netCents in a hand-copied family of types. The compiler has no idea the copies were related, so the ones you forget remain valid types describing data that no longer exists.`,
        `Derived types keep the relationship. Rename the field in the base and a Pick that still mentions the old name becomes an error on the exact line that needs attention.`
      ],
      analogy: `A bus company prints one timetable and lets every stop display its own column. When the 8:15 moves to 8:20 nobody cycles from stop to stop with a pen.`,
      wrongCode: `interface Ticket {
  seat: string;
  netCents: number;
}

type TicketPrice = Pick<Ticket, "priceCents">;`,
      compilerError: `index.ts(6,33): error TS2344: Type '"priceCents"' does not satisfy the constraint 'keyof Ticket'.`,
      code: `interface Ticket {
  seat: string;
  netCents: number;
  scannedAt?: string;
}

type TicketPrice = Pick<Ticket, "netCents">;
type SoldTicket = Readonly<Ticket>;

const price: TicketPrice = { netCents: 1450 };
const sold: SoldTicket = { seat: "F12", ...price };

console.log(sold);`,
      compilerResult: `No errors.`,
      output: `{ seat: 'F12', netCents: 1450 }`,
      note: `Keep one full type per concept and derive the rest. If you cannot say which type is the source, you have two sources.`
    },
    {
      heading: `1.2 Reading the definitions yourself`,
      level: `intermediate`,
      paragraphs: [
        `Most utilities are built from two features. A mapped type walks over the keys of a type and produces a property for each. A conditional type asks whether one type fits another and picks a branch. Partial, Required, Readonly, Pick and Record are mapped types. Exclude, Extract, ReturnType and Parameters are conditional types.`,
        `You can prove it by writing your own copy of one under a different name. If the copy and the original behave the same, you have understood the original.`
      ],
      analogy: `Taking the lid off a kitchen timer shows a spring and two gears. You will keep buying timers, but you stop being afraid of them.`,
      code: `type Optionalised<T> = { [K in keyof T]?: T[K] };
type Without<T, U> = T extends U ? never : T;

interface Oven {
  degrees: number;
  fan: boolean;
}

type Mode = "bake" | "grill" | "defrost";

const mine: Optionalised<Oven> = { fan: true };
const builtIn: Partial<Oven> = mine;
const hot: Without<Mode, "defrost"> = "grill";
const alsoHot: Exclude<Mode, "defrost"> = hot;

console.log(builtIn, alsoHot);`,
      compilerResult: `No errors. The home-made versions and the built-in ones are assignable to each other.`,
      output: `{ fan: true } grill`,
      note: `Four string utilities, Uppercase, Lowercase, Capitalize and Uncapitalize, are marked intrinsic. The compiler implements those itself, so you cannot rebuild them in plain type syntax.`
    }
  ]
};

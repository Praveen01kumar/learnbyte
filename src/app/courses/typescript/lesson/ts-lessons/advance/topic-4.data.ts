import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Stop four: closed lists the compiler can count`,
  level: `intermediate`,
  paragraphs: [
    `A literal type has a single value. "stop" as a type admits the string "stop" and no other. Alone that is of little use; in a union it becomes a closed list of choices, and closed lists let the compiler count. It can tell you that a value is not on the list, and it can tell you that you forgot one.`,
    `The second trick works by narrowing down to nothing. Every branch of a switch removes one member from the union. When all are handled, what remains is never, the type with no values. Assign the leftover to a variable of type never and the line compiles only if nothing is left over. Add a member next month and that line turns red in every switch that has not caught up. Exhaustiveness Checking has the full set of variations.`
  ],
  analogy: `A teacher counting children back onto the bus ticks names off a list. The bus leaves when the list is empty. If a new pupil joined the class that morning, the leftover name is what stops the driver.`,
  wrongCode: `type Signal = "clear" | "caution" | "stop";

function speedLimit(signal: Signal): number {
  switch (signal) {
    case "clear":
      return 120;
    case "stop":
      return 0;
    default: {
      const missing: never = signal;
      return missing;
    }
  }
}`,
  compilerError: `index.ts(10,13): error TS2322: Type 'string' is not assignable to type 'never'.`,
  code: `type Signal = "clear" | "caution" | "stop";

function speedLimit(signal: Signal): number {
  switch (signal) {
    case "clear":
      return 120;
    case "caution":
      return 40;
    case "stop":
      return 0;
    default: {
      const missing: never = signal;
      throw new Error(\`Unhandled signal \${missing}\`);
    }
  }
}

console.log(speedLimit("clear"), speedLimit("caution"), speedLimit("stop"));`,
  compilerResult: `No errors.`,
  output: `120 40 0`,
  note: `For a union of plain strings the message only says that string does not fit never. Hover over signal in the default branch to see which member is left, here "caution".`,
  mistakes: [
    `Writing a default branch that returns some harmless value. It swallows new members silently, and that is the bug this pattern exists to prevent.`,
    `Typing a field as string "for now" when only four values are legal. Every comparison against a misspelled value then compiles.`
  ],
  edgeCases: [
    `The throw in the default branch is still useful at runtime, because values from JSON or old JavaScript callers can be outside the union.`
  ],
  subsections: [
    {
      heading: `4.1 Literals that widen on the way`,
      level: `intermediate`,
      paragraphs: [
        `Store "right" in an object property and TypeScript infers string for it, because you might assign something else later. Then you pass the object to a function that wants "left" | "right" and it refuses. The value is right, the inferred type is too wide.`,
        `You can annotate the object, add as const, or use satisfies from 4.9. Literal Inference Type compares the three and explains when each one is the right cure.`
      ],
      analogy: `Write "table for 4" in the reservation book in pencil and the host assumes the number may change. Write it in ink and everyone plans around 4.`,
      wrongCode: `type Align = "left" | "right";

function pad(text: string, options: { align: Align; width: number }): string {
  return options.align === "left" ? text.padEnd(options.width, ".") : text.padStart(options.width, ".");
}

const priceColumn = { align: "right", width: 8 };
pad("9.50", priceColumn);`,
      compilerError: `index.ts(8,13): error TS2345: Argument of type '{ align: string; width: number; }' is not assignable to parameter of type '{ align: Align; width: number; }'.
  Types of property 'align' are incompatible.
    Type 'string' is not assignable to type 'Align'.`,
      code: `type Align = "left" | "right";
interface Column {
  align: Align;
  width: number;
}

function pad(text: string, options: Column): string {
  return options.align === "left" ? text.padEnd(options.width, ".") : text.padStart(options.width, ".");
}

const nameColumn = { align: "left", width: 10 } as const;
const priceColumn = { align: "right", width: 8 } satisfies Column;

console.log(pad("Lentils", nameColumn) + pad("9.50", priceColumn));`,
      compilerResult: `No errors.`,
      output: `Lentils.......9.50`,
      note: `as const also makes the properties readonly. That is usually welcome, and occasionally the reason a later assignment fails.`
    },
    {
      heading: `4.2 Counting with a lookup table`,
      level: `advanced`,
      paragraphs: [
        `When each case only maps to a value, a lookup object does the same counting with less code. Type it as Record<Union, Value> and each member becomes a required key. A forgotten member is a missing property.`,
        `I use the switch when branches do different work and the record when they differ only in data.`
      ],
      analogy: `A row of labelled hooks in a nursery, one per child, shows an empty hook immediately. You need no counting at all.`,
      wrongCode: `type Fabric = "wool" | "linen" | "silk";

const washAt: Record<Fabric, number> = {
  wool: 30,
  linen: 60,
};`,
      compilerError: `index.ts(3,7): error TS2741: Property 'silk' is missing in type '{ wool: number; linen: number; }' but required in type 'Record<Fabric, number>'.`,
      code: `type Fabric = "wool" | "linen" | "silk";

const washAt: Record<Fabric, number> = {
  wool: 30,
  linen: 60,
  silk: 20,
};

const basket: Fabric[] = ["linen", "silk"];
const coolest = Math.min(...basket.map((fabric) => washAt[fabric]));
console.log(\`wash at \${coolest} degrees\`);`,
      compilerResult: `No errors.`,
      output: `wash at 20 degrees`,
      note: `A Record typed by a union rejects unknown keys in the literal as well, so typos and omissions are both covered.`
    }
  ]
};

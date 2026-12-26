import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Complete the compass`,
    task: `Write opposite(direction) for the four points of the compass, with an annotated return type and no default. Remove one case and read the error before you put it back.`,
    hint: `Input and output have the same union type.`,
    solution: `type Direction = "north" | "east" | "south" | "west";

function opposite(direction: Direction): Direction {
  switch (direction) {
    case "north":
      return "south";
    case "south":
      return "north";
    case "east":
      return "west";
    case "west":
      return "east";
  }
}

console.log(opposite("north"), opposite("west"), opposite(opposite("east")));`,
    expectedOutput: `south east east`
  },
  {
    title: `A helper of your own`,
    task: `Write unreachable(value: never, context: string): never and use it in a function that turns a union of three drinks into a temperature. Show the message that appears for a value that came in through JSON.`,
    hint: `The compiler accepts the call only if all three drinks have been handled before.`,
    solution: `type Drink = "tea" | "juice" | "cocoa";

function unreachable(value: never, context: string): never {
  throw new Error(\`\${context}: \${String(value)}\`);
}

function degrees(drink: Drink): number {
  if (drink === "tea") return 80;
  if (drink === "juice") return 8;
  if (drink === "cocoa") return 65;
  return unreachable(drink, "no temperature for");
}

console.log(degrees("cocoa"));
try {
  degrees(JSON.parse('"glue"') as Drink);
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
    expectedOutput: `65
no temperature for: glue`
  },
  {
    title: `From switch to table`,
    task: `A function returns the opening time for each day type: "weekday" 9, "saturday" 10, "holiday" closed. Write it with a complete table in which closed is null, and a function that returns a text.`,
    hint: `Record<DayType, number | null>. The null has to be handled when reading.`,
    solution: `type DayType = "weekday" | "saturday" | "holiday";

const opensAt: Record<DayType, number | null> = {
  weekday: 9,
  saturday: 10,
  holiday: null,
};

function sign(day: DayType): string {
  const hour = opensAt[day];
  return hour === null ? "closed today" : \`open from \${hour}:00\`;
}

console.log(sign("saturday"));
console.log(sign("holiday"));`,
    expectedOutput: `open from 10:00
closed today`
  },
  {
    title: `A grid for two unions`,
    task: `A pedestrian light depends on the colour ("red" or "green") and on whether the button was pressed ("pressed" or "idle"). Write a complete table for the next colour and a function next(colour, button). Then write the same with a joined word and satisfies never, and compare the results for all combinations.`,
    hint: `The nested Record needs four entries. The template string needs as const.`,
    solution: `type Colour = "red" | "green";
type Button = "pressed" | "idle";

const table: Record<Colour, Record<Button, Colour>> = {
  red: { pressed: "green", idle: "red" },
  green: { pressed: "green", idle: "red" },
};

function next(colour: Colour, button: Button): Colour {
  const situation = \`\${colour}/\${button}\` as const;
  switch (situation) {
    case "red/pressed":
    case "green/pressed":
      return "green";
    case "red/idle":
    case "green/idle":
      return "red";
    default:
      return situation satisfies never;
  }
}

const colours: Colour[] = ["red", "green"];
const buttons: Button[] = ["pressed", "idle"];
for (const colour of colours) {
  for (const button of buttons) {
    console.log(colour, button, "->", table[colour][button], table[colour][button] === next(colour, button));
  }
}`,
    expectedOutput: `red pressed -> green true
red idle -> red true
green pressed -> green true
green idle -> red true`
  }
];

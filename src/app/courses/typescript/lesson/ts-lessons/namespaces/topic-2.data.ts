import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. The JavaScript a namespace turns into`,
  level: `intermediate`,
  paragraphs: [
    `Most TypeScript syntax vanishes when it compiles. A namespace with values in it does not. The compiler produces a var and an immediately invoked function that receives an object and hangs the exported members on it.`,
    `Look at the closing line of the wrapper in the emitted code below. The expression Name || (Name = {}) means: use the object if it exists already, otherwise create it. That small detail allows a namespace to be split over several blocks and even several files, because every block adds to whatever the earlier ones left there.`,
    `Non-exported declarations become plain local variables of the function. Exported functions are declared locally first and then assigned to the object, so calls inside the block stay direct.`
  ],
  analogy: `A market stall is set up at dawn by one person who does the work out of sight and puts only the goods for sale on the table. By the time customers arrive, the setting up is over and the table is what they deal with.`,
  code: `namespace Thermostat {
  const minimum = 5;

  function clamp(celsius: number): number {
    return Math.max(celsius, minimum);
  }

  export function setTo(celsius: number): string {
    return \`target \${clamp(celsius)} C\`;
  }
}

console.log(Thermostat.setTo(21));
console.log(Thermostat.setTo(-3));`,
  compilerResult: `No errors.`,
  emittedJs: `var Thermostat;
(function (Thermostat) {
    const minimum = 5;
    function clamp(celsius) {
        return Math.max(celsius, minimum);
    }
    function setTo(celsius) {
        return \`target \${clamp(celsius)} C\`;
    }
    Thermostat.setTo = setTo;
})(Thermostat || (Thermostat = {}));
console.log(Thermostat.setTo(21));
console.log(Thermostat.setTo(-3));`,
  output: `target 21 C
target 5 C`,
  note: `In the output, minimum and clamp are ordinary locals of the wrapper function. Only setTo is copied onto the Thermostat object.`,
  mistakes: [
    `Assuming a namespace is free at runtime because "TypeScript types are erased". The container, the wrapper and every value inside are real code.`,
    `Calling into a namespace above the line where it is declared. The wrapper has not run yet at that point.`
  ],
  edgeCases: [
    `Property access through the object costs next to nothing in a modern engine. The price you pay is in bundle size, since bundlers have a harder time removing unused members from such an object.`
  ],
  subsections: [
    {
      heading: `2.1 Type-only namespaces leave nothing behind`,
      level: `intermediate`,
      paragraphs: [
        `If a namespace contains only interfaces and type aliases, there is nothing to run, so nothing is emitted. The official term is a non-instantiated namespace. You can use its types freely, but the name does not exist as a value.`,
        `Add a single function or constant and the whole thing becomes a value again. This switch happens silently, which is good to know when you are hunting for a stray object in a bundle.`
      ],
      analogy: `A seating plan drawn in the air during a phone call helps two people agree. Nobody has to throw it away afterwards. Print it on a board, and it becomes an object that takes up room.`,
      wrongCode: `namespace Seating {
  export interface Row {
    letter: string;
    seats: number;
  }
}

console.log(Seating);`,
      compilerError: `index.ts(8,13): error TS2708: Cannot use namespace 'Seating' as a value.`,
      code: `namespace Seating {
  export interface Row {
    letter: string;
    seats: number;
  }
  export type Block = Row[];
}

const balcony: Seating.Block = [
  { letter: "A", seats: 12 },
  { letter: "B", seats: 14 },
];
console.log(balcony.reduce((sum, row) => sum + row.seats, 0));`,
      compilerResult: `No errors.`,
      emittedJs: `const balcony = [
    { letter: "A", seats: 12 },
    { letter: "B", seats: 14 },
];
console.log(balcony.reduce((sum, row) => sum + row.seats, 0));`,
      output: `26`,
      note: `TS2708 is the error number to remember here: the name is a namespace, and there is no value to go with it.`
    },
    {
      heading: `2.2 Exported variables are properties, not copies`,
      level: `intermediate`,
      paragraphs: [
        `An exported let is handled differently from a private one. Every read and write inside the block is rewritten to go through the object, so code inside and outside always sees the same current value.`,
        `The trap appears when you copy the value out by destructuring. You get a snapshot. Changes made later through the namespace do not reach your local constant.`
      ],
      analogy: `Writing the scoreboard total on your hand is fine until the next goal. The board changes, your hand does not.`,
      wrongCode: `namespace Scoreboard {
  export let home = 0;
  export function goal(): void {
    home += 1;
  }
}

const { home } = Scoreboard;
Scoreboard.goal();
console.log("board shows", Scoreboard.home, "but my copy says", home);`,
      compilerError: `No compiler error. At runtime:
board shows 1 but my copy says 0`,
      code: `namespace Scoreboard {
  export let away = 0;
  export function awayGoal(): void {
    away += 1;
  }
}

Scoreboard.awayGoal();
Scoreboard.awayGoal();
console.log("away:", Scoreboard.away);`,
      compilerResult: `No errors.`,
      emittedJs: `var Scoreboard;
(function (Scoreboard) {
    Scoreboard.away = 0;
    function awayGoal() {
        Scoreboard.away += 1;
    }
    Scoreboard.awayGoal = awayGoal;
})(Scoreboard || (Scoreboard = {}));
Scoreboard.awayGoal();
Scoreboard.awayGoal();
console.log("away:", Scoreboard.away);`,
      output: `away: 2`,
      note: `An exported let can also be overwritten by any caller. Export a function that returns the value instead, unless you want everyone to have a pen.`
    },
    {
      heading: `2.3 The wrapper runs in order`,
      level: `intermediate`,
      paragraphs: [
        `Function declarations are hoisted, so JavaScript lets you call one above its definition. A namespace only hoists the empty var. Its content appears when execution reaches the wrapper, and any access before that hits undefined.`,
        `The compiler does not stop you, which is why this is a runtime failure and not a red underline.`
      ],
      analogy: `The bakery has its name painted on the window all night. Ask for bread at four in the morning and you find a door with a name on it.`,
      wrongCode: `console.log(Bakery.firstBatch());

namespace Bakery {
  export function firstBatch(): string {
    return "rye at 06:00";
  }
}`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'firstBatch')`,
      code: `function announce(): string {
  return \`Next: \${NightBakery.secondBatch()}\`;
}

namespace NightBakery {
  export function secondBatch(): string {
    return "baguettes at 07:30";
  }
}

console.log(announce());`,
      compilerResult: `No errors.`,
      output: `Next: baguettes at 07:30`,
      note: `Functions that mention the namespace may stand anywhere, as long as they are called after the block has run.`
    }
  ]
};

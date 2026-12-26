import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Function with settings`,
    task: `Write a function paint(squareMetres) that returns the number of cans needed, rounded up. The coverage per can, 8 square metres, should be readable as paint.coverage. Print both.`,
    hint: `Function declaration first, namespace with an exported constant below it.`,
    solution: `function paint(squareMetres: number): number {
  return Math.ceil(squareMetres / paint.coverage);
}

namespace paint {
  export const coverage = 8;
}

console.log(paint(42));
console.log(paint.coverage);`,
    expectedOutput: `6
8`
  },
  {
    title: `Enum with a next step`,
    task: `Create an enum Signal with the string values Red, Green and Amber. Merge a function next(signal) that returns the following signal in the order red, green, amber, red. Print three steps starting from red.`,
    hint: `A Record keyed by the enum is a compact way to write the order. Keep it unexported.`,
    solution: `enum Signal {
  Red = "red",
  Green = "green",
  Amber = "amber",
}

namespace Signal {
  const order: Record<Signal, Signal> = {
    [Signal.Red]: Signal.Green,
    [Signal.Green]: Signal.Amber,
    [Signal.Amber]: Signal.Red,
  };
  export function next(signal: Signal): Signal {
    return order[signal];
  }
}

let current = Signal.Red;
for (let step = 0; step < 3; step++) {
  current = Signal.next(current);
  console.log(current);
}`,
    expectedOutput: `green
amber
red`
  },
  {
    title: `A class and its event types`,
    task: `Write a class Doorbell with a method on(event, listener) and a method press(). The type of the event names, "ring" or "mute", and of the listener should be available as Doorbell.EventName and Doorbell.Listener. The third press mutes the bell.`,
    hint: `Both types go into a namespace below the class. It can stay type-only.`,
    solution: `class Doorbell {
  private presses = 0;
  private readonly listeners: { event: Doorbell.EventName; listener: Doorbell.Listener }[] = [];

  on(event: Doorbell.EventName, listener: Doorbell.Listener): this {
    this.listeners.push({ event, listener });
    return this;
  }

  press(): void {
    this.presses += 1;
    const event: Doorbell.EventName = this.presses >= 3 ? "mute" : "ring";
    for (const entry of this.listeners) {
      if (entry.event === event) entry.listener(this.presses);
    }
  }
}

namespace Doorbell {
  export type EventName = "ring" | "mute";
  export type Listener = (press: number) => void;
}

const bell = new Doorbell()
  .on("ring", (press) => console.log(\`ding \${press}\`))
  .on("mute", (press) => console.log(\`muted after \${press}\`));
bell.press();
bell.press();
bell.press();`,
    expectedOutput: `ding 1
ding 2
muted after 3`
  },
  {
    title: `Extend a global type safely`,
    task: `A library declares the global namespace Kiosk with an interface Item that has a title. In your module, add an optional price to it, and write a function tag(item) that prints the price or "ask us".`,
    hint: `declare global, then the namespace, then the interface. An optional property keeps old items valid.`,
    solution: `// file: kiosk.d.ts
declare namespace Kiosk {
  interface Item {
    title: string;
  }
}
// file: index.ts
declare global {
  namespace Kiosk {
    interface Item {
      price?: number;
    }
  }
}

function tag(item: Kiosk.Item): string {
  return \`\${item.title}: \${item.price?.toFixed(2) ?? "ask us"}\`;
}

console.log(tag({ title: "Postcard", price: 1.2 }));
console.log(tag({ title: "Old map" }));
export {};`,
    expectedOutput: `Postcard: 1.20
Old map: ask us`
  }
];

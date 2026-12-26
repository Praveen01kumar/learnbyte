import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Typed wiring for a greenhouse controller`,
  description: [
    `A greenhouse controller emits a few events. Widgets subscribe by implementing methods named after them. The project derives the handler type from the event map, attaches widgets to a hub and dispatches by name. Every name in the middle layer comes from the single interface at the top.`,
    `Notice where the code is loose and where it is strict. The hub builds one string and performs one lookup through an assertion. Everything a widget author touches is checked: method names, payload shapes, and the names passed to emit.`,
    `After running it, add an event called misted to ClimateEvents. Nothing breaks, because handlers are optional. Then remove the question mark in HandlersOf and count how many places the compiler sends you to.`
  ],
  code: `interface ClimateEvents {
  heated: { zone: string; celsius: number };
  watered: { zone: string; litres: number };
  alarm: { reason: string };
}

type HandlersOf<Events> = {
  [K in keyof Events as \`on\${Capitalize<string & K>}\`]?: (payload: Events[K]) => void;
};

type Widget = { title: string } & HandlersOf<ClimateEvents>;

function capitalize<T extends string>(text: T): Capitalize<T> {
  return (text.charAt(0).toUpperCase() + text.slice(1)) as Capitalize<T>;
}

class ClimateHub {
  private readonly widgets: Widget[] = [];

  attach(widget: Widget): this {
    this.widgets.push(widget);
    return this;
  }

  emit<K extends keyof ClimateEvents>(event: K, payload: ClimateEvents[K]): void {
    const name = \`on\${capitalize(event)}\`;
    const listeners = this.widgets.filter((widget) => name in widget);
    for (const widget of listeners) {
      const handler = widget[name as keyof Widget] as (payload: ClimateEvents[K]) => void;
      handler(payload);
    }
    console.log(\`  \${event}: \${listeners.map((widget) => widget.title).join(", ") || "nobody"}\`);
  }
}

let litresToday = 0;

const hub = new ClimateHub()
  .attach({
    title: "Water meter",
    onWatered: ({ litres }) => {
      litresToday += litres;
    },
  })
  .attach({
    title: "Log",
    onHeated: ({ zone, celsius }) => console.log(\`\${zone} reached \${celsius} C\`),
    onWatered: ({ zone, litres }) => console.log(\`\${zone} got \${litres} l\`),
  });

hub.emit("heated", { zone: "Ferns", celsius: 24 });
hub.emit("watered", { zone: "Ferns", litres: 12 });
hub.emit("watered", { zone: "Citrus", litres: 30 });
hub.emit("alarm", { reason: "window open" });
console.log("total litres:", litresToday);`,
  compilerResult: `No errors.`,
  output: `Ferns reached 24 C
  heated: Log
Ferns got 12 l
  watered: Water meter, Log
Citrus got 30 l
  watered: Water meter, Log
  alarm: nobody
total litres: 42`
};

import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Topics for a chain of weather buoys`,
  description: [
    `Buoys at sea send short messages. Each has a topic such as buoy/7/wave and a body in text form. The topic type is built from a number hole and the keys of a table, so adding a kind of reading in one place extends the type, the parser and the check at the same time.`,
    `Follow one message through the code. The raw topic is a plain string, parseTopic tests it and returns the captured parts, and decode uses the kind to select the reader. Subscriptions are typed as well: a handler for wave readings receives a number, a handler for the battery receives a boolean. The single assertion sits where a table lookup and its generic key meet, a spot the compiler cannot follow.`,
    `To try it out, add a wind reader that returns the text unchanged, subscribe to "wind", and then misspell the kind in one of the subscribe calls.`
  ],
  code: `const readers = {
  wave: (body: string): number => Number(body),
  temp: (body: string): number => Number(body),
  battery: (body: string): boolean => body === "ok",
};

type Kind = keyof typeof readers;
type Reading<K extends Kind> = ReturnType<(typeof readers)[K]>;
type Topic<K extends Kind = Kind> = \`buoy/\${number}/\${K}\`;
type Handler<K extends Kind> = (buoy: number, reading: Reading<K>) => void;

function isKind(text: string): text is Kind {
  return Object.hasOwn(readers, text);
}

function parseTopic(text: string): { topic: Topic; buoy: number; kind: Kind } | undefined {
  const match = /^buoy\\/(\\d+)\\/([a-z]+)$/.exec(text);
  if (match === null || !isKind(match[2])) {
    return undefined;
  }
  const buoy = Number(match[1]);
  const kind = match[2];
  return { topic: \`buoy/\${buoy}/\${kind}\`, buoy, kind };
}

const handlers: { [K in Kind]: Handler<K>[] } = { wave: [], temp: [], battery: [] };

function subscribe<K extends Kind>(kind: K, handler: Handler<K>): void {
  handlers[kind].push(handler);
}

function deliver<K extends Kind>(kind: K, buoy: number, body: string): number {
  const reading = readers[kind](body) as Reading<K>;
  for (const handler of handlers[kind]) {
    handler(buoy, reading);
  }
  return handlers[kind].length;
}

subscribe("wave", (buoy, metres) => console.log(\`  buoy \${buoy}: waves of \${metres.toFixed(1)} m\`));
subscribe("wave", (buoy, metres) => {
  if (metres > 4) console.log(\`  buoy \${buoy}: storm warning\`);
});
subscribe("battery", (buoy, healthy) => console.log(\`  buoy \${buoy}: battery \${healthy ? "fine" : "low"}\`));

const incoming: [topic: string, body: string][] = [
  ["buoy/7/wave", "1.25"],
  ["buoy/12/wave", "5.5"],
  ["buoy/7/battery", "weak"],
  ["buoy/7/temp", "11"],
  ["buoy/x/wave", "2"],
  ["buoy/7/colour", "red"],
];

for (const [text, body] of incoming) {
  const parsed = parseTopic(text);
  if (parsed === undefined) {
    console.log(\`\${text} ignored\`);
    continue;
  }
  console.log(parsed.topic);
  const count = deliver(parsed.kind, parsed.buoy, body);
  if (count === 0) console.log("  nobody listens");
}

const example: Topic<"temp"> = "buoy/3/temp";
console.log(example, "is a valid topic type");`,
  compilerResult: `No errors.`,
  output: `buoy/7/wave
  buoy 7: waves of 1.3 m
buoy/12/wave
  buoy 12: waves of 5.5 m
  buoy 12: storm warning
buoy/7/battery
  buoy 7: battery low
buoy/7/temp
  nobody listens
buoy/x/wave ignored
buoy/7/colour ignored
buoy/3/temp is a valid topic type`
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Describe the API in one table`,
  level: `beginner`,
  paragraphs: [
    `Start with data, not with functions. An endpoint consists of a method, a path and a few facts about what goes in and out. Write them into an object, one entry per operation, and give each a name that says what it does for the caller: listPlots, bookPlot, returnPlot.`,
    `Two pieces of syntax make the table useful for types. as const keeps the literal texts, so that the compiler sees "/plots/:plotId" and not just string. satisfies, available since TypeScript 4.9, checks the table against a general shape without replacing the precise type by it. With an annotation you would get the check and lose the precision.`,
    `From then on the table is the only place where an address is written down. A search for "/plots" finds one file.`
  ],
  analogy: `An allotment has one plan at the gate: every plot, every path, every tap. Nobody carries a private sketch, and if a path is moved, one sheet is changed.`,
  wrongCode: `interface EndpointShape {
  method: "GET" | "POST" | "DELETE";
  path: \`/\${string}\`;
}

const endpoints = {
  listPlots: { method: "GET", path: "/plots" },
  bookPlot: { method: "POST", path: "plots/:plotId/bookings" },
} as const satisfies Record<string, EndpointShape>;`,
  compilerError: `index.ts(9,22): error TS1360: Type '{ readonly listPlots: { readonly method: "GET"; readonly path: "/plots"; }; readonly bookPlot: { readonly method: "POST"; readonly path: "plots/:plotId/bookings"; }; }' does not satisfy the expected type 'Record<string, EndpointShape>'.
  Property 'bookPlot' is incompatible with index signature.
    Type '{ readonly method: "POST"; readonly path: "plots/:plotId/bookings"; }' is not assignable to type 'EndpointShape'.
      Types of property 'path' are incompatible.
        Type '"plots/:plotId/bookings"' is not assignable to type '\`/\${string}\`'.`,
  code: `interface EndpointShape {
  method: "GET" | "POST" | "DELETE";
  path: \`/\${string}\`;
}

const endpoints = {
  listPlots: { method: "GET", path: "/plots" },
  bookPlot: { method: "POST", path: "/plots/:plotId/bookings" },
  returnPlot: { method: "DELETE", path: "/plots/:plotId/bookings/:year" },
} as const satisfies Record<string, EndpointShape>;

type EndpointName = keyof typeof endpoints;

function summary(name: EndpointName): string {
  const { method, path } = endpoints[name];
  return \`\${name.padEnd(10)} \${method.padEnd(6)} \${path}\`;
}

const names: EndpointName[] = ["listPlots", "bookPlot", "returnPlot"];
console.log(names.map(summary).join("\\n"));`,
  compilerResult: `No errors. EndpointName is the union of the three keys, so summary("listPlot") would be rejected.`,
  output: `listPlots  GET    /plots
bookPlot   POST   /plots/:plotId/bookings
returnPlot DELETE /plots/:plotId/bookings/:year`,
  note: `Name the entries after the intention, not after the method and path. When an address changes, the name and all callers stay.`,
  mistakes: [
    `Annotating the table as Record<string, EndpointShape>. Then every string is a valid name and every path is just a string.`,
    `Deriving names from a naming scheme with clever types. A table that people can read beats one that types itself.`
  ],
  edgeCases: [
    `as const satisfies works in this order only. It first freezes the literals, then checks the result.`
  ],
  subsections: [
    {
      heading: `1.1 What plain fetch does not tell you`,
      level: `beginner`,
      paragraphs: [
        `fetch gives you a Response, and its method json returns Promise<any>. any fits everywhere, so the line const plot: Plot = await response.json() compiles for whatever the server sends. The annotation is a claim, and the compiler has no way to check it.`,
        `You can try this without a network. Response is a normal class, available in Node, and you can create one with any body you like. We will use that trick through the whole lesson.`
      ],
      analogy: `The seed packet says "carrots". You sowed it, watered it, and in July you have radishes. The label was printed before anyone looked into the bag.`,
      wrongCode: `interface PlotCard {
  label: string;
  squareMetres: number;
}

const response = new Response('{"label":"North 7","area":120}');
const plot: PlotCard = await response.json();
console.log(\`\${plot.label}: \${plot.squareMetres} m²\`);`,
      compilerError: `No compiler error. At runtime:
North 7: undefined m²`,
      code: `interface PlotCard {
  label: string;
  squareMetres: number;
}

function toPlotCard(data: unknown): PlotCard {
  if (
    typeof data === "object" && data !== null &&
    "label" in data && typeof data.label === "string" &&
    "squareMetres" in data && typeof data.squareMetres === "number"
  ) {
    return { label: data.label, squareMetres: data.squareMetres };
  }
  throw new Error("this is not a plot card");
}

for (const body of ['{"label":"North 7","squareMetres":120}', '{"label":"North 7","area":120}']) {
  try {
    const plot = toPlotCard(await new Response(body).json());
    console.log(\`\${plot.label}: \${plot.squareMetres} m²\`);
  } catch (error) {
    console.log(String(error));
  }
}`,
      compilerResult: `No errors.`,
      output: `North 7: 120 m²
Error: this is not a plot card`,
      note: `The second reply fails at the door, with the name of what was expected. In the first version it fails somewhere in the page, or not at all.`
    },
    {
      heading: `1.2 The reply type lives in a decoder`,
      level: `intermediate`,
      paragraphs: [
        `Writing the check by hand gives you a function from unknown to a certain type. Such a function is called a decoder. Put it into the table entry, and the entry carries both the check and the type. ReturnType reads the type back out.`,
        `This removes the need for a second list that says which name returns what. There is no way for the two to drift apart, as there is only one.`
      ],
      analogy: `The gauge for potatoes at the wholesaler: what falls through is not a potato of size two. Whoever owns the gauge does not need a definition of size two.`,
      wrongCode: `type Decoder<T> = (data: unknown) => T;

const waterMeter: Decoder<number> = (data) => {
  if (typeof data !== "number") throw new Error("expected a number");
  return data;
};

const table = { readMeter: { path: "/meter", reply: waterMeter } };
type MeterReply = ReturnType<(typeof table)["readMeter"]["reply"]>;

const litres: MeterReply = "340 l";`,
      compilerError: `index.ts(11,7): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `type Decoder<T> = (data: unknown) => T;

const count: Decoder<number> = (data) => {
  if (typeof data !== "number") throw new Error(\`expected a number, got \${typeof data}\`);
  return data;
};
const names: Decoder<string[]> = (data) => {
  if (Array.isArray(data) && data.every((item) => typeof item === "string")) return data;
  throw new Error("expected a list of names");
};

const table = {
  readMeter: { path: "/meter", reply: count },
  waitingList: { path: "/waiting", reply: names },
};

type Table = typeof table;
type ReplyOf<K extends keyof Table> = ReturnType<Table[K]["reply"]>;

const canned: Record<keyof Table, string> = { readMeter: "340", waitingList: '["Ilse","Tarek"]' };

const litres: ReplyOf<"readMeter"> = table.readMeter.reply(JSON.parse(canned.readMeter));
const waiting: ReplyOf<"waitingList"> = table.waitingList.reply(JSON.parse(canned.waitingList));
console.log(litres / 10, waiting.map((name) => name.toUpperCase()));`,
      compilerResult: `No errors.`,
      output: `34 [ 'ILSE', 'TAREK' ]`,
      note: `Handing the type to the call instead, as in get<Plot>("/plots/7"), looks similar and checks nothing. It is an assertion in disguise.`
    }
  ]
};

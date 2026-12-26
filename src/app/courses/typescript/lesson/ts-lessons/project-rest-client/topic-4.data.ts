import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Reading the reply`,
  level: `intermediate`,
  paragraphs: [
    `A reply is read in three steps, and the order matters. First the status: response.ok is true for 200 to 299. Then the raw body. Last the decoder, which turns unknown data into the promised type or refuses.`,
    `The body can be read once. After response.json() or response.text() it is used up, and a second attempt rejects with a TypeError. For this reason one function should do all the reading and pass on finished values.`,
    `Reading as text first and parsing yourself is a little more code than json(). It pays off on the day a proxy replies with an HTML page: you still have the text and can put its beginning into the error message.`
  ],
  analogy: `The post arrives. You look at the sender, then open the envelope, then check that the contents match your order. Nobody checks the contents of a letter that belongs to the neighbour.`,
  wrongCode: `interface Plot {
  id: string;
}

async function readPlot(response: Response): Promise<Plot> {
  if (!response.ok) return undefined;
  return { id: await response.text() };
}`,
  compilerError: `index.ts(6,21): error TS2322: Type 'undefined' is not assignable to type 'Plot'.`,
  code: `async function readJson<T>(response: Response, decode: (data: unknown) => T): Promise<T> {
  const text = await response.text();
  if (!response.ok) throw new Error(\`status \${response.status}: \${text}\`);
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new Error(\`not JSON: \${text.slice(0, 12)}...\`, { cause: error });
  }
  return decode(data);
}

const toTotal = (data: unknown): number => {
  if (typeof data === "number") return data;
  throw new Error(\`expected a total, got \${JSON.stringify(data)}\`);
};

const replies = [
  new Response("48"),
  new Response("gate is locked", { status: 403 }),
  new Response("<html><body>Maintenance</body></html>"),
  new Response('{"total":48}'),
];
for (const reply of replies) {
  console.log(await readJson(reply, toTotal).catch((error: Error) => error.message));
}`,
  compilerResult: `No errors.`,
  output: `48
status 403: gate is locked
not JSON: <html><body>...
expected a total, got {"total":48}`,
  note: `Four replies, four different endings, and only the first one produces a number. The type Promise<number> is now true.`,
  mistakes: [
    `Calling response.json() before looking at the status. An error page in HTML then shows up as a syntax error, and the 502 behind it is never mentioned.`,
    `Printing entire reply bodies into error messages. They may contain data that has no business in a log.`
  ],
  edgeCases: [
    `A decoder costs time in proportion to the data. For normal replies you will not measure it. For lists with a hundred thousand rows check the outer shape and a sample, and write down that you did.`
  ],
  subsections: [
    {
      heading: `4.1 A handful of small decoders`,
      level: `intermediate`,
      paragraphs: [
        `Hand-written checks get long. Three building blocks cover this API: text, whole number, and a function record that takes a decoder per field. The type of the result follows from the fields through a mapped type.`,
        `Each decoder gets the name of the place it looks at, so the message says where the problem is. If you want to go on from here, with unions, defaults and lists of all problems, the schema validator project does exactly that.`
      ],
      analogy: `The inspector walks the garden with a list: hedge below 1.20, shed at the back, compost in place. She notes "shed, plot 12" and not "something is wrong here".`,
      wrongCode: `type Decoder<T> = (data: unknown, at: string) => T;

const text: Decoder<string> = (data, at) => {
  if (typeof data === "string") return data;
  throw new Error(\`\${at} is not a text\`);
};

const plotFields = { id: text, squareMetres: text };
type Plot = { [K in keyof typeof plotFields]: ReturnType<(typeof plotFields)[K]> };

const double = (plot: Plot): number => plot.squareMetres * 2;`,
      compilerError: `index.ts(11,40): error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.`,
      code: `type Decoder<T> = (data: unknown, at: string) => T;

const text: Decoder<string> = (data, at) => {
  if (typeof data === "string") return data;
  throw new Error(\`\${at} is not a text\`);
};
const whole: Decoder<number> = (data, at) => {
  if (typeof data === "number" && Number.isInteger(data)) return data;
  throw new Error(\`\${at} is not a whole number\`);
};
const record = <T>(fields: { [K in keyof T]: Decoder<T[K]> }): Decoder<T> => (data, at) => {
  if (typeof data !== "object" || data === null) throw new Error(\`\${at} is not an object\`);
  const source = new Map<string, unknown>(Object.entries(data));
  const result: Partial<T> = {};
  for (const key in fields) result[key] = fields[key](source.get(key), \`\${at}.\${key}\`);
  return result as T;
};

const toShed = record({ colour: text, size: record({ width: whole, depth: whole }) });

const shed = toShed({ colour: "green", size: { width: 2, depth: 3 }, note: "leaks" }, "shed");
console.log(shed, shed.size.width * shed.size.depth);
try {
  toShed({ colour: "green", size: { width: "2" } }, "shed");
} catch (error) {
  console.log(String(error));
}`,
      compilerResult: `No errors. T is inferred from the fields, so shed.size.width is a number without any annotation.`,
      output: `{ colour: 'green', size: { width: 2, depth: 3 } } 6
Error: shed.size.width is not a whole number`,
      note: `Unknown fields such as note are left out of the result. A new field on the server therefore does not break an old client.`
    },
    {
      heading: `4.2 Replies without a body`,
      level: `intermediate`,
      paragraphs: [
        `A successful DELETE often answers 204, No Content. There is nothing to parse, and response.json() rejects with a syntax error although all went well. Some servers also send 201 with an empty body.`,
        `Treat an empty text as undefined and leave the decision to the decoder. An endpoint without a reply gets a decoder called nothing, which accepts undefined only. The type of the call is then Promise<undefined>, and the special case has vanished from the client.`
      ],
      analogy: `You hand in the key, the caretaker nods. Waiting at the window for a written confirmation would only hold up the queue.`,
      wrongCode: `const returned = new Response(null, { status: 204 });

try {
  await returned.json();
  console.log("plot returned");
} catch (error) {
  console.log("could not return the plot:", error instanceof Error ? error.name : "unknown");
}`,
      compilerError: `No compiler error. At runtime:
could not return the plot: SyntaxError`,
      code: `type Decoder<T> = (data: unknown) => T;

const nothing: Decoder<undefined> = (data) => {
  if (data !== undefined) throw new Error("expected an empty reply");
  return undefined;
};
const receipt: Decoder<string> = (data) => {
  if (typeof data === "string") return data;
  throw new Error(data === undefined ? "the reply is empty" : "expected a receipt");
};

async function read<T>(response: Response, decode: Decoder<T>): Promise<T> {
  const body = await response.text();
  const data: unknown = body === "" ? undefined : JSON.parse(body);
  return decode(data);
}

console.log(await read(new Response(null, { status: 204 }), nothing));
console.log(await read(new Response('"key 14 received"', { status: 200 }), receipt));
await read(new Response("", { status: 201 }), receipt).catch((error: Error) => console.log(error.message));`,
      compilerResult: `No errors.`,
      output: `undefined
key 14 received
the reply is empty`,
      note: `new Response("", { status: 204 }) throws a TypeError. With this status the body has to be null, a detail you meet when you write fakes.`
    }
  ]
};

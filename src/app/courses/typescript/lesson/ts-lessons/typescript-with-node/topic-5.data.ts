import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Answering HTTP requests with node:http`,
  level: `intermediate`,
  paragraphs: [
    `createServer takes a function with two typed parameters, IncomingMessage and ServerResponse. You rarely need to annotate them, contextual typing does it. A framework such as Express wraps the same two objects, so what you learn here stays useful.`,
    `One detail surprises people: request.url and request.method are optional. The class IncomingMessage is also used for responses on the client side, and those have no url. Inside a server handler both are set, but the type cannot say so. A fallback with ?? costs you nothing.`,
    `request.url holds only the path and the query, for example "/shows?day=fri". Feed it to the URL class with a base address and let it do the splitting. The base is a dummy and never contacted.`
  ],
  analogy: `A caller at the ticket office always has a question, but the form has the field "question" marked as optional, because the same form is used for the answers. You glance at it, and carry on.`,
  wrongCode: `import { createServer } from "node:http";

const server = createServer((request, response) => {
  const path = request.url.split("?")[0];
  response.end(path);
});`,
  compilerError: `index.ts(4,16): error TS18048: 'request.url' is possibly 'undefined'.`,
  code: `import { once } from "node:events";
import { createServer } from "node:http";

const server = createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost");
  if (request.method === "GET" && url.pathname === "/shows") {
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ day: url.searchParams.get("day") ?? "today" }));
    return;
  }
  response.writeHead(404).end("no such page");
});

server.listen(0);
await once(server, "listening");
const address = server.address();
if (address === null || typeof address === "string") throw new Error("not a TCP server");

for (const path of ["/shows?day=fri", "/shop"]) {
  const reply = await fetch(\`http://localhost:\${address.port}\${path}\`);
  console.log(reply.status, await reply.text());
}
server.close();`,
  compilerResult: `No errors.`,
  output: `200 {"day":"fri"}
404 no such page`,
  note: `Port 0 asks the operating system for a free port, ideal for tests. address() returns a string for a pipe or socket file and null before listening, hence the check.`,
  mistakes: [
    `Forgetting return after sending an answer. The function runs on and the second writeHead throws an ERR_HTTP_HEADERS_SENT error.`,
    `Making the handler async without catching errors. Its rejected promise belongs to nobody, and by default an unhandled rejection stops the process.`
  ],
  edgeCases: [
    `server.close() stops accepting connections and waits for the running ones. From Node 19 on it also closes idle keep-alive connections.`
  ],
  subsections: [
    {
      heading: `5.1 Reading a request body with a limit`,
      level: `intermediate`,
      paragraphs: [
        `The request is a readable stream, so everything from the previous topic applies. Collect the Buffers, join them at the end, decode once. Joining before decoding avoids the broken characters.`,
        `Never collect without a limit. A client can send gigabytes, and your process would keep them all. The example below stops storing once the limit is passed and reads the remainder without keeping it, so that the client still gets a proper 413 answer.`,
        `JSON.parse gives you any. Store it as unknown and check the shape before you use it, either with a guard or with a validator like the one in the schema validator project.`
      ],
      analogy: `The cloakroom takes coats. If someone arrives with a sofa, you do not first carry it inside and then look at the sign with the size limit.`,
      wrongCode: `import type { IncomingMessage } from "node:http";

async function readGuests(request: IncomingMessage): Promise<number> {
  const pieces: Buffer[] = [];
  for await (const piece of request) pieces.push(piece);
  const body: unknown = JSON.parse(Buffer.concat(pieces).toString("utf8"));
  return body.guests;
}`,
      compilerError: `index.ts(7,10): error TS18046: 'body' is of type 'unknown'.`,
      code: `import { Readable } from "node:stream";

async function readBody(request: Readable, limit: number): Promise<string | undefined> {
  const pieces: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    const piece: Buffer = chunk;
    size += piece.length;
    if (size <= limit) pieces.push(piece);
  }
  return size <= limit ? Buffer.concat(pieces).toString("utf8") : undefined;
}

const arriving = (...parts: string[]) => Readable.from(parts.map((part) => Buffer.from(part)));

const small = await readBody(arriving('{"gue', 'sts":4}'), 100);
const huge = await readBody(arriving("x".repeat(80), "x".repeat(80)), 100);
console.log(small);
console.log(huge ?? "413 body too large");`,
      compilerResult: `No errors.`,
      output: `{"guests":4}
413 body too large`,
      note: `readBody asks for a Readable, not an IncomingMessage. Every request is one, and the test needs no server.`
    },
    {
      heading: `5.2 Headers and a table of routes`,
      level: `advanced`,
      paragraphs: [
        `Header names arrive in lower case, and their types vary. The well-known ones are listed one by one, so request.headers.host is string | undefined. Any other name may legally occur more than once, which gives string | string[] | undefined.`,
        `Once there are more than two or three routes, move them into a table. Let each handler take plain data and return plain data, a status and a body. A single function at the bottom translates between those objects and HTTP. Handlers written this way are tested by calling them, and the template literal type of the keys catches a route that lacks its method. How parameters inside a path can be typed is shown under Template literal types.`
      ],
      analogy: `The switchboard connects calls. The people behind the extensions answer questions, and none of them has to know how the switchboard is wired.`,
      wrongCode: `import type { IncomingMessage } from "node:http";

function hallOf(request: IncomingMessage): string {
  return request.headers["x-hall"] ?? "main";
}`,
      compilerError: `index.ts(4,3): error TS2322: Type 'string | string[]' is not assignable to type 'string'.
  Type 'string[]' is not assignable to type 'string'.`,
      code: `interface Call {
  query: URLSearchParams;
  hall: string;
}
interface Answer {
  status: number;
  body: { message: string };
}
type Route = \`\${"GET" | "POST"} /\${string}\`;

const routes = new Map<Route, (call: Call) => Answer>([
  ["GET /lights", ({ hall }) => ({ status: 200, body: { message: \`\${hall}: dimmed\` } })],
  ["POST /lights", ({ query, hall }) => ({ status: 202, body: { message: \`\${hall}: to \${query.get("level") ?? "0"}\` } })],
]);

const firstOf = (header: string | string[] | undefined): string | undefined =>
  Array.isArray(header) ? header[0] : header;

function dispatch(method: string, target: string, headers: NodeJS.Dict<string | string[]>): Answer {
  const url = new URL(target, "http://localhost");
  const handler = [...routes].find(([route]) => route === \`\${method} \${url.pathname}\`)?.[1];
  if (handler === undefined) return { status: 404, body: { message: "unknown route" } };
  return handler({ query: url.searchParams, hall: firstOf(headers["x-hall"]) ?? "main" });
}

console.log(dispatch("GET", "/lights", {}));
console.log(dispatch("POST", "/lights?level=40", { "x-hall": ["studio", "dome"] }));
console.log(dispatch("DELETE", "/lights", {}));`,
      compilerResult: `No errors.`,
      output: `{ status: 200, body: { message: 'main: dimmed' } }
{ status: 202, body: { message: 'studio: to 40' } }
{ status: 404, body: { message: 'unknown route' } }`,
      note: `Headers come from the client. Treat x-hall like any other input and check it against the halls you know before using it in a file name.`
    }
  ]
};

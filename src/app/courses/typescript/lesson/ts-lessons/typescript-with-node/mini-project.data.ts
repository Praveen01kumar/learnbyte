import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Announcement service for a planetarium`,
  description: [
    `The front desk of a planetarium wants to post short announcements, and the screens in the foyer want to read them. The service keeps them in a text file with one JSON document per line, so that adding one means appending a line. All parts of the lesson meet here: settings from an environment object, a file that may not exist yet, a body with a size limit, plain request functions and an orderly end.`,
    `Reading the file does not trust it. A line that is broken or has the wrong form is skipped, because one bad line should not darken every screen. After the start the program plays its own client, so you can watch it work without a second terminal.`,
    `To extend it, add a DELETE route, or let the service read its folder from a DATA_DIR variable.`
  ],
  code: `import { once } from "node:events";
import { appendFile, mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer, type IncomingMessage } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";

interface Announcement {
  text: string;
  minutes: number;
}

function readSettings(env: NodeJS.ProcessEnv): { port: number; bodyLimit: number } {
  const port = Number(env.PORT ?? "0");
  const bodyLimit = Number(env.BODY_LIMIT ?? "200");
  if (!Number.isInteger(port) || !Number.isInteger(bodyLimit)) throw new Error("PORT and BODY_LIMIT must be whole numbers");
  return { port, bodyLimit };
}

function parseAnnouncement(text: string): Announcement | undefined {
  try {
    const data: unknown = JSON.parse(text);
    if (typeof data !== "object" || data === null || !("text" in data) || !("minutes" in data)) return undefined;
    if (typeof data.text !== "string" || typeof data.minutes !== "number") return undefined;
    return { text: data.text, minutes: data.minutes };
  } catch {
    return undefined;
  }
}

class AnnouncementFile {
  constructor(private readonly path: string) {}

  async add(item: Announcement): Promise<void> {
    await appendFile(this.path, JSON.stringify(item) + "\\n", "utf8");
  }
  async list(): Promise<Announcement[]> {
    const text = await readFile(this.path, "utf8").catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return "";
      throw error;
    });
    return text.split("\\n").flatMap((line) => parseAnnouncement(line) ?? []);
  }
}

async function readBody(request: IncomingMessage, limit: number): Promise<string | undefined> {
  const pieces: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    const piece: Buffer = chunk;
    size += piece.length;
    if (size <= limit) pieces.push(piece);
  }
  return size <= limit ? Buffer.concat(pieces).toString("utf8") : undefined;
}

const settings = readSettings({ BODY_LIMIT: "80" });
const folder = await mkdtemp(join(tmpdir(), "foyer-"));
const store = new AnnouncementFile(join(folder, "announcements.jsonl"));

async function answer(request: IncomingMessage): Promise<{ status: number; body: object }> {
  const route = \`\${request.method} \${request.url}\`;
  if (route === "GET /announcements") return { status: 200, body: await store.list() };
  if (route !== "POST /announcements") return { status: 404, body: { problem: "unknown route" } };
  const text = await readBody(request, settings.bodyLimit);
  if (text === undefined) return { status: 413, body: { problem: "too long" } };
  const item = parseAnnouncement(text);
  if (item === undefined) return { status: 400, body: { problem: "needs text and minutes" } };
  await store.add(item);
  return { status: 201, body: item };
}

const server = createServer((request, response) => {
  answer(request)
    .catch(() => ({ status: 500, body: { problem: "internal error" } }))
    .then(({ status, body }) => {
      response.writeHead(status, { "Content-Type": "application/json" });
      response.end(JSON.stringify(body));
    });
});

server.listen(settings.port);
await once(server, "listening");
const address = server.address();
if (address === null || typeof address === "string") throw new Error("not a TCP server");
const target = \`http://localhost:\${address.port}/announcements\`;

async function show(label: string, init?: RequestInit): Promise<void> {
  const reply = await fetch(target, init);
  console.log(label.padEnd(9), reply.status, await reply.text());
}

await show("empty");
await show("post", { method: "POST", body: '{"text":"Doors open","minutes":10}' });
await show("bad", { method: "POST", body: '{"text":"Doors open"}' });
await show("too long", { method: "POST", body: "x".repeat(300) });
await show("list");

server.close();
await once(server, "close");
await rm(folder, { recursive: true });
console.log("closed");`,
  compilerResult: `No errors.`,
  output: `empty     200 []
post      201 {"text":"Doors open","minutes":10}
bad       400 {"problem":"needs text and minutes"}
too long  413 {"problem":"too long"}
list      200 [{"text":"Doors open","minutes":10}]
closed`
};

import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `The allotment client, assembled`,
  description: [
    `Four files. decode.ts holds the building blocks for replies, endpoints.ts the table, client.ts the generic part, and index.ts starts a small server and uses the client. The generic part does not know a single word about gardens. If you point it at another table, you have a client for another API.`,
    `Follow the call bookPlot once. Its key selects an entry of the table. From the path come the params, from the encoder the body, from the decoder the reply. Inside call a few assertions remain, where the compiler cannot connect the generic key with its entry, and everything outside is checked. A value that cannot be part of a path is a bug of the caller, so that one is thrown and not returned. The server is deliberately rude: one reply has a field with the wrong type, and one never arrives.`,
    `Then extend it. Add an endpoint renamePlot with a new method PATCH and see which places the compiler sends you to. After that, accept a signal from the caller as in the step on time limits, which is left out here to save lines, and wrap call in the retry rule.`
  ],
  code: `// file: decode.ts
export type Decoder<T> = (data: unknown, at: string) => T;

const expected = (what: string, at: string): never => {
  throw new Error(\`\${at} should be \${what}\`);
};
export const text: Decoder<string> = (data, at) => (typeof data === "string" ? data : expected("a text", at));
export const whole: Decoder<number> = (data, at) =>
  typeof data === "number" && Number.isInteger(data) ? data : expected("a whole number", at);
export const nothing: Decoder<undefined> = (data, at) => (data === undefined ? data : expected("empty", at));
export const listOf = <T>(item: Decoder<T>): Decoder<T[]> => (data, at) =>
  Array.isArray(data) ? data.map((entry, index) => item(entry, \`\${at}[\${index}]\`)) : expected("a list", at);
export const record = <T>(fields: { [K in keyof T]: Decoder<T[K]> }): Decoder<T> => (data, at) => {
  if (typeof data !== "object" || data === null) return expected("an object", at);
  const source = new Map<string, unknown>(Object.entries(data));
  const result: Partial<T> = {};
  for (const key in fields) result[key] = fields[key](source.get(key), \`\${at}.\${key}\`);
  return result as T;
};
// file: endpoints.ts
import { listOf, nothing, record, text, whole, type Decoder } from "./decode.js";

export interface Endpoint {
  method: "GET" | "POST" | "DELETE";
  path: \`/\${string}\`;
  reply: Decoder<unknown>;
  body?: (value: never) => string;
}

const json = <T>() => (value: T): string => JSON.stringify(value);
const plot = record({ id: text, squareMetres: whole });

export const gardenApi = {
  listPlots: { method: "GET", path: "/plots", reply: listOf(plot) },
  showPlot: { method: "GET", path: "/plots/:plotId", reply: plot },
  bookPlot: {
    method: "POST",
    path: "/plots/:plotId/bookings",
    body: json<{ gardener: string; year: number }>(),
    reply: record({ booking: whole }),
  },
  returnPlot: { method: "DELETE", path: "/plots/:plotId/bookings/:year", reply: nothing },
} as const satisfies Record<string, Endpoint>;
// file: client.ts
import type { Endpoint } from "./endpoints.js";

type ParamNames<P> =
  P extends \`\${string}:\${infer Name}/\${infer Rest}\` ? Name | ParamNames<Rest> :
  P extends \`\${string}:\${infer Name}\` ? Name : never;
type Params = Record<string, string | number>;
type Needs<E extends Endpoint> =
  & ([ParamNames<E["path"]>] extends [never] ? unknown : { params: Record<ParamNames<E["path"]>, string | number> })
  & (E extends { body: (value: infer Body) => string } ? { body: Body } : unknown)
  & { query?: Params };
type Args<N> = {} extends N ? [input?: N] : [input: N];

export type Problem =
  | { kind: "offline" | "shape"; detail: string }
  | { kind: "timeout"; ms: number }
  | { kind: "status"; status: number };
export type Reply<T> = { ok: true; value: T } | { ok: false; problem: Problem };

const failed = (problem: Problem): { ok: false; problem: Problem } => ({ ok: false, problem });
const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

function addressOf(path: string, params: Params, query: Params): string {
  const filled = path.replace(/:(\\w+)/g, (_match, name: string) => {
    const value = String(params[name] ?? "");
    if (value === "" || value === "." || value === "..") throw new RangeError(\`bad value for :\${name}\`);
    return encodeURIComponent(value);
  });
  const search = new URLSearchParams(Object.entries(query).map(([key, value]) => [key, String(value)])).toString();
  return search === "" ? filled : \`\${filled}?\${search}\`;
}

export function createClient<Api extends Record<string, Endpoint>>(api: Api, baseUrl: string, timeoutMs = 1_000) {
  return async function call<K extends keyof Api>(
    name: K,
    ...args: Args<Needs<Api[K]>>
  ): Promise<Reply<ReturnType<Api[K]["reply"]>>> {
    const endpoint: Endpoint = api[name];
    const input = (args[0] ?? {}) as { params?: Params; query?: Params; body?: never };
    const url = baseUrl + addressOf(endpoint.path, input.params ?? {}, input.query ?? {});
    const headers = new Headers({ accept: "application/json" });
    if (endpoint.body) headers.set("content-type", "application/json");
    const body = endpoint.body?.(input.body as never);

    let response: Response;
    let received: string;
    try {
      response = await fetch(url, { method: endpoint.method, headers, body, signal: AbortSignal.timeout(timeoutMs) });
      received = await response.text();
    } catch (error) {
      const late = error instanceof DOMException && error.name === "TimeoutError";
      return failed(late ? { kind: "timeout", ms: timeoutMs } : { kind: "offline", detail: messageOf(error) });
    }
    if (!response.ok) return failed({ kind: "status", status: response.status });
    try {
      const data: unknown = received === "" ? undefined : JSON.parse(received);
      return { ok: true, value: endpoint.reply(data, String(name)) as ReturnType<Api[K]["reply"]> };
    } catch (error) {
      return failed({ kind: "shape", detail: messageOf(error) });
    }
  };
}
// file: index.ts
import { createServer } from "node:http";
import { once } from "node:events";
import { createClient, type Problem } from "./client.js";
import { gardenApi } from "./endpoints.js";

const server = createServer(async (request, response) => {
  let body = "";
  for await (const chunk of request) body += String(chunk);
  const send = (status: number, data?: object) => response.writeHead(status).end(data && JSON.stringify(data));
  switch (\`\${request.method} \${request.url}\`) {
    case "GET /plots?minArea=100": return send(200, [{ id: "N/7", squareMetres: 120 }]);
    case "POST /plots/N%2F7/bookings": return send(201, { booking: body.length });
    case "DELETE /plots/N%2F7/bookings/2027": return send(204);
    case "GET /plots/old": return send(200, { id: "old", squareMetres: "ninety" });
    case "GET /plots/slow": return;
    default: return send(404);
  }
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const address = server.address();
if (address === null || typeof address === "string") throw new Error("no port");

function explain(problem: Problem): string {
  switch (problem.kind) {
    case "offline": return \`no connection (\${problem.detail})\`;
    case "timeout": return \`no answer within \${problem.ms} ms\`;
    case "status": return \`refused with \${problem.status}\`;
    case "shape": return \`unexpected reply: \${problem.detail}\`;
  }
}

const call = createClient(gardenApi, \`http://127.0.0.1:\${address.port}\`, 300);
try {
  const plots = await call("listPlots", { query: { minArea: 100 } });
  const plotId = plots.ok ? plots.value[0].id : "none";
  const booked = await call("bookPlot", { params: { plotId }, body: { gardener: "Ilse", year: 2027 } });
  console.log(plotId, booked.ok ? \`booking \${booked.value.booking}\` : explain(booked.problem));
  const returned = await call("returnPlot", { params: { plotId, year: 2027 } });
  console.log(returned.ok ? "plot returned" : explain(returned.problem));
  for (const name of ["old", "slow", "gone"]) {
    const shown = await call("showPlot", { params: { plotId: name } });
    console.log(\`\${name}: \${shown.ok ? shown.value.squareMetres : explain(shown.problem)}\`);
  }
} finally {
  server.close();
  server.closeAllConnections();
}`,
  compilerResult: `No errors.`,
  output: `N/7 booking 31
plot returned
old: unexpected reply: showPlot.squareMetres should be a whole number
slow: no answer within 300 ms
gone: refused with 404`
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Failures as part of the reply`,
  level: `advanced`,
  paragraphs: [
    `A network call has many expected ways to fail, so by the rule from Error Handling Patterns they belong in the return type. Four kinds are enough. The server was not reached. It took too long. It answered with an error status. Or it answered with something that does not fit the decoder. Each has other facts and calls for another reaction.`,
    `The function around fetch is the border where exceptions become problems. Be careful to sort by the step in which something failed, not by the class of the error alone. fetch rejects with a TypeError when there is no connection, and a bug in your code may be a TypeError as well.`
  ],
  analogy: `You wrote to the association and got no answer. Is the letterbox gone, are they slow, did they say no, or did they send you the reply to somebody else's letter? You would act differently in each case.`,
  wrongCode: `type Problem =
  | { kind: "offline"; reason: string }
  | { kind: "status"; status: number; detail: string }
  | { kind: "shape"; detail: string };

function advice(problem: Problem): string {
  if (problem.kind === "offline") return "check your connection";
  return \`the server said \${problem.status}\`;
}`,
  compilerError: `index.ts(8,37): error TS2339: Property 'status' does not exist on type '{ kind: "status"; status: number; detail: string; } | { kind: "shape"; detail: string; }'.
  Property 'status' does not exist on type '{ kind: "shape"; detail: string; }'.`,
  code: `type Problem =
  | { kind: "offline"; reason: string }
  | { kind: "status"; status: number; detail: string }
  | { kind: "shape"; detail: string };
type Reply<T> = { ok: true; value: T } | { ok: false; problem: Problem };

const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

async function exchange<T>(send: () => Promise<Response>, decode: (data: unknown) => T): Promise<Reply<T>> {
  let response: Response;
  let body: string;
  try {
    response = await send();
    body = await response.text();
  } catch (error) {
    return { ok: false, problem: { kind: "offline", reason: messageOf(error) } };
  }
  if (!response.ok) {
    return { ok: false, problem: { kind: "status", status: response.status, detail: body } };
  }
  try {
    return { ok: true, value: decode(JSON.parse(body)) };
  } catch (error) {
    return { ok: false, problem: { kind: "shape", detail: messageOf(error) } };
  }
}

const isOpen = (data: unknown): boolean => {
  if (typeof data === "boolean") return data;
  throw new Error("expected true or false");
};

console.log(await exchange(async () => new Response("true"), isOpen));
console.log(await exchange(async () => new Response("gate key lost", { status: 500 }), isOpen));
console.log(await exchange(async () => new Response('"yes"'), isOpen));
console.log(await exchange(async () => { throw new TypeError("fetch failed"); }, isOpen));`,
  compilerResult: `No errors.`,
  output: `{ ok: true, value: true }
{
  ok: false,
  problem: { kind: 'status', status: 500, detail: 'gate key lost' }
}
{
  ok: false,
  problem: { kind: 'shape', detail: 'expected true or false' }
}
{ ok: false, problem: { kind: 'offline', reason: 'fetch failed' } }`,
  note: `Reading the body is inside the first try as well. A connection can break after the headers have arrived, and then text() rejects.`,
  mistakes: [
    `One kind called error with a message for everything. The caller then has to compare texts to find out if a retry makes sense.`,
    `Showing the detail of a status problem to users. It was written by the server for developers.`
  ],
  edgeCases: [
    `A decoder that throws because of a bug of its own is reported as shape here. If that bothers you, let decoders throw a class of their own and rethrow all else.`
  ],
  subsections: [
    {
      heading: `5.1 When fetch rejects and when it does not`,
      level: `intermediate`,
      paragraphs: [
        `This is the best known trap of fetch: a 404 or 500 is a success from its point of view. The request went out and an answer came back. The promise rejects only if there is no answer, because of a refused connection, a failed name lookup or an abort.`,
        `In Node the rejection is a TypeError with the text "fetch failed", which helps nobody. The interesting part is in cause, usually an error with a code. The example takes a port that was free a moment ago, where nobody is listening any more.`
      ],
      analogy: `"No" is an answer. Only when the phone is not picked up have you not got one.`,
      wrongCode: `async function deletePlot(send: () => Promise<Response>): Promise<string> {
  try {
    await send();
    return "plot deleted";
  } catch {
    return "failed";
  }
}

console.log(await deletePlot(async () => new Response("still booked", { status: 409 })));`,
      compilerError: `No compiler error. At runtime:
plot deleted`,
      code: `import { createServer } from "node:http";
import { once } from "node:events";
import type { AddressInfo } from "node:net";

const server = createServer();
server.listen(0, "127.0.0.1");
await once(server, "listening");
const { port } = server.address() as AddressInfo;
server.close();
await once(server, "close");

function codeOf(error: unknown): string {
  const cause = error instanceof Error ? error.cause : undefined;
  if (typeof cause === "object" && cause !== null && "code" in cause) return String(cause.code);
  return "no code";
}

try {
  await fetch(\`http://127.0.0.1:\${port}/plots\`);
} catch (error) {
  console.log(String(error));
  console.log(codeOf(error));
}`,
      compilerResult: `No errors.`,
      output: `TypeError: fetch failed
ECONNREFUSED`,
      note: `Put the code into the reason of your offline problem. ECONNREFUSED and ENOTFOUND tell an operator two different things at first sight.`
    },
    {
      heading: `5.2 A time limit next to the caller's signal`,
      level: `advanced`,
      paragraphs: [
        `fetch has no short time limit of its own that you could rely on. The client needs one, and at the same time the caller may want to cancel, for example because the user has left the page. Both arrive at fetch through a single signal.`,
        `Here one controller belongs to the request, and fetch gets its signal, not the controller itself. A timer aborts it, the caller's signal aborts it, and a variable remembers which of them came first. The result is two different problems: a timeout may be retried, a cancellation should end in silence. The timer is cleared only after the body has been read, since a server can also stall halfway through.`
      ],
      analogy: `You wait for a call from the plumber until noon. Either the clock strikes twelve, or your partner calls to say the tap is fine again. In both cases you stop waiting, but only in one do you ring the plumber again.`,
      wrongCode: `const controller = new AbortController();
const request = new Request("http://garden.example.test/plots", { signal: controller });`,
      compilerError: `index.ts(2,67): error TS2740: Type 'AbortController' is missing the following properties from type 'AbortSignal': aborted, onabort, reason, throwIfAborted, and 3 more.`,
      code: `type Ended = { kind: "done"; body: string } | { kind: "timeout"; ms: number } | { kind: "cancelled" };
type Send = (signal: AbortSignal) => Promise<Response>;

async function limited(send: Send, ms: number, caller?: AbortSignal): Promise<Ended> {
  if (caller?.aborted) return { kind: "cancelled" };
  const own = new AbortController();
  let why: Ended | undefined;
  const stop = (reason: Ended): void => {
    why ??= reason;
    own.abort();
  };
  const onCancel = (): void => stop({ kind: "cancelled" });
  const timer = setTimeout(() => stop({ kind: "timeout", ms }), ms);
  caller?.addEventListener("abort", onCancel, { once: true });
  try {
    const response = await send(own.signal);
    return { kind: "done", body: await response.text() };
  } catch (error) {
    if (why) return why;
    throw error;
  } finally {
    clearTimeout(timer);
    caller?.removeEventListener("abort", onCancel);
  }
}

const slowServer: Send = (signal) =>
  new Promise((_resolve, reject) => signal.addEventListener("abort", () => reject(signal.reason)));

const visitor = new AbortController();
console.log(await limited(async () => new Response("12 plots"), 50));
console.log(await limited(slowServer, 20));
setTimeout(() => visitor.abort(), 5);
console.log(await limited(slowServer, 2_000, visitor.signal));`,
      compilerResult: `No errors.`,
      output: `{ kind: 'done', body: '12 plots' }
{ kind: 'timeout', ms: 20 }
{ kind: 'cancelled' }`,
      note: `slowServer behaves like fetch in one important point: it rejects when its signal is aborted. A fake that ignores the signal would hang here.`
    },
    {
      heading: `5.3 Which requests may be repeated`,
      level: `advanced`,
      paragraphs: [
        `A GET can be sent again without harm. A DELETE too, since a plot that has been returned stays returned. In HTTP such methods are called idempotent. A POST is not one of them: if the reply got lost, the booking may exist, and a second attempt creates another.`,
        `The status plays a part as well. 503 and 429 mean "later", and the server may add a header Retry-After with a number of seconds. A 400 will be a 400 again. All of this fits into a pure function that returns the pause, or undefined for "do not repeat". The loop around it is the one from the error handling lesson.`
      ],
      analogy: `Knocking twice does no damage. Posting the same order twice gets you two deliveries of manure.`,
      wrongCode: `type Method = "GET" | "POST" | "DELETE";

function pauseBefore(method: Method, status: number): number {
  if (method === "POST") return undefined;
  return status === 503 ? 500 : 0;
}`,
      compilerError: `index.ts(4,26): error TS2322: Type 'undefined' is not assignable to type 'number'.`,
      code: `type Method = "GET" | "POST" | "DELETE";

interface Attempt {
  method: Method;
  status: number;
  retryAfter: string | null;
  attempt: number;
}

const repeatable: Record<Method, boolean> = { GET: true, DELETE: true, POST: false };

function pauseBefore({ method, status, retryAfter, attempt }: Attempt): number | undefined {
  if (!repeatable[method] || attempt >= 3) return undefined;
  if (status !== 429 && status !== 503) return undefined;
  const seconds = Number(retryAfter ?? "");
  return seconds > 0 ? Math.min(seconds, 30) * 1000 : attempt * 250;
}

console.log(pauseBefore({ method: "GET", status: 503, retryAfter: null, attempt: 1 }));
console.log(pauseBefore({ method: "GET", status: 429, retryAfter: "4", attempt: 2 }));
console.log(pauseBefore({ method: "GET", status: 400, retryAfter: null, attempt: 1 }));
console.log(pauseBefore({ method: "POST", status: 503, retryAfter: "4", attempt: 1 }));`,
      compilerResult: `No errors.`,
      output: `250
4000
undefined
undefined`,
      note: `Retry-After may also contain a date. Number turns that into NaN, NaN > 0 is false, and the function falls back to its own pause.`
    }
  ]
};

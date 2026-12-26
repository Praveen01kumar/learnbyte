import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Testing without the real server`,
  level: `advanced`,
  paragraphs: [
    `The client gets fetch as a setting, with the global one as the default. That is the whole trick. A test passes its own function, and the rest of the code runs unchanged: address, headers, status, decoder.`,
    `typeof fetch gives you the exact type of the function. It is wide on the parameter side: the first argument may be a string, a URL or a Request. If your client only ever passes a string, demand less. A small type of your own, (url: string, init: RequestInit) => Promise<Response>, accepts the real fetch and makes fakes easy to write.`
  ],
  analogy: `To test the new garden gate you do not wait for a storm. You push against it with your hand, in the place where the wind would push.`,
  wrongCode: `const fakeFetch: typeof fetch = async (url: string) => {
  return new Response(url.endsWith("/plots") ? "[]" : null);
};`,
  compilerError: `index.ts(1,7): error TS2322: Type '(url: string) => Promise<Response>' is not assignable to type '(input: RequestInfo | URL, init?: RequestInit | undefined) => Promise<Response>'.
  Types of parameters 'url' and 'input' are incompatible.
    Type 'RequestInfo | URL' is not assignable to type 'string'.
      Type 'Request' is not assignable to type 'string'.`,
  code: `type Send = (url: string, init: RequestInit) => Promise<Response>;

interface ClientOptions {
  baseUrl: string;
  send?: Send;
}

function createClient({ baseUrl, send = fetch }: ClientOptions) {
  return {
    async countFree(): Promise<number> {
      const response = await send(\`\${baseUrl}/plots/free\`, { method: "GET" });
      return Number(await response.text());
    },
  };
}

const seen: string[] = [];
const client = createClient({
  baseUrl: "http://garden.example.test",
  send: async (url, init) => {
    seen.push(\`\${init.method} \${url}\`);
    return new Response("5");
  },
});

console.log(await client.countFree());
console.log(seen);`,
  compilerResult: `No errors. The global fetch is accepted as the default for Send, since it takes a string and more.`,
  output: `5
[ 'GET http://garden.example.test/plots/free' ]`,
  note: `A fake returns real Response objects. It costs one line, and the reading code is tested along with the rest.`,
  mistakes: [
    `Replacing the global fetch during tests. Tests that run at the same time get in each other's way, and one of them forgets to put it back.`,
    `Faking the client itself in its own tests. What you want to know is which address it calls and how it deals with the answer.`
  ],
  edgeCases: [
    `A fake is only as good as your knowledge of the server. Keep at least one test that runs against the real service or a recorded reply.`
  ],
  subsections: [
    {
      heading: `6.1 A fake with routes`,
      level: `intermediate`,
      paragraphs: [
        `One reply is not enough for a client with several endpoints. Use a table from "METHOD /path" to a function that builds the reply. Build it each time, as a Response can be read only once. Unknown routes should fail loudly, with the route in the message, because a typo in a test is found quickly that way.`
      ],
      analogy: `A flight simulator has a prepared answer for each lever. For a lever nobody thought of it stops the session, it does not pretend that all is well.`,
      wrongCode: `type Routes = Record<\`\${"GET" | "POST"} /\${string}\`, () => Response>;

const routes: Routes = {
  "GET /taps": () => new Response("[1,2]"),
  "PATCH /taps/1": () => new Response(null, { status: 204 }),
};`,
      compilerError: `index.ts(5,3): error TS2322: Type '{ "GET /taps": () => Response; "PATCH /taps/1": () => Response; }' is not assignable to type 'Routes'.
  Object literal may only specify known properties, and '"PATCH /taps/1"' does not exist in type 'Routes'.`,
      code: `type Routes = Record<\`\${"GET" | "POST"} /\${string}\`, (body: string) => Response>;

function fakeServer(routes: Routes) {
  const table = new Map(Object.entries(routes));
  return async (url: string, init: { method: string; body?: string }): Promise<Response> => {
    const route = \`\${init.method} \${new URL(url).pathname}\`;
    const reply = table.get(route);
    if (reply === undefined) throw new Error(\`the fake has no route \${route}\`);
    return reply(init.body ?? "");
  };
}

const send = fakeServer({
  "GET /taps": () => new Response("[1,2]"),
  "POST /taps": (body) => new Response(body, { status: 201 }),
});
const base = "http://garden.example.test";

const created = await send(\`\${base}/taps\`, { method: "POST", body: '{"near":"S3"}' });
console.log(created.status, await created.text());
for (let round = 0; round < 2; round++) {
  console.log(await (await send(\`\${base}/taps?dry=true\`, { method: "GET" })).text());
}
await send(\`\${base}/tabs\`, { method: "GET" }).catch((error: Error) => console.log(error.message));`,
      compilerResult: `No errors.`,
      output: `201 {"near":"S3"}
[1,2]
[1,2]
the fake has no route GET /tabs`,
      note: `Compare the pathname, and look at the query separately if a test is about filters. Whole URLs as keys break with each new filter.`
    },
    {
      heading: `6.2 A real server for the last mile`,
      level: `advanced`,
      paragraphs: [
        `Fakes skip the part between fetch and the server: encoding, headers, connections. A tiny HTTP server in the same process covers it. Listen on port 0, and the system picks a free port. Read it from server.address(), which has to be narrowed: for a server on a socket file it is a string, before listening it is null.`,
        `Close the server in finally. If it stays open, the test run does not end.`
      ],
      analogy: `The dress rehearsal is on the real stage with the real curtain. The audience is missing, but if the curtain jams, you find out tonight.`,
      wrongCode: `import { createServer } from "node:http";

const server = createServer((_request, response) => response.end("ok"));
server.listen(0, "127.0.0.1");
const port: number = server.address().port;`,
      compilerError: `index.ts(5,22): error TS2531: Object is possibly 'null'.
index.ts(5,39): error TS2339: Property 'port' does not exist on type 'string | AddressInfo'.
  Property 'port' does not exist on type 'string'.`,
      code: `import { createServer, type RequestListener } from "node:http";
import { once } from "node:events";

async function withServer<T>(listener: RequestListener, use: (base: string) => Promise<T>): Promise<T> {
  const server = createServer(listener);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (address === null || typeof address === "string") throw new Error("no port");
  try {
    return await use(\`http://127.0.0.1:\${address.port}\`);
  } finally {
    server.close();
    server.closeAllConnections();
  }
}

const answer = await withServer(
  (request, response) => {
    response.writeHead(request.url === "/sheds/N%2F7" ? 200 : 404, { "content-type": "application/json" });
    response.end(JSON.stringify({ asked: request.url, accepts: request.headers.accept }));
  },
  async (base) => {
    const reply = await fetch(\`\${base}/sheds/\${encodeURIComponent("N/7")}\`, {
      headers: { accept: "application/json" },
    });
    return \`\${reply.status} \${await reply.text()}\`;
  },
);
console.log(answer);`,
      compilerResult: `No errors.`,
      output: `200 {"asked":"/sheds/N%2F7","accepts":"application/json"}`,
      note: `The server sees N%2F7, still encoded. This is the sort of detail a fake would have confirmed without checking.`
    }
  ]
};

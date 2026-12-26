import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `List the write operations`,
    task: `Given an endpoint table with as const, write a type NamesWith<Method> that yields only the names of endpoints with the given method. Use it for a function that accepts only GET endpoints and prints their path.`,
    hint: `Map each key to itself or never, then index with keyof the table.`,
    solution: `const table = {
  listTools: { method: "GET", path: "/tools" },
  lendTool: { method: "POST", path: "/tools/loans" },
  showRules: { method: "GET", path: "/rules" },
} as const;

type Table = typeof table;
type NamesWith<Method extends string> = {
  [K in keyof Table]: Table[K]["method"] extends Method ? K : never;
}[keyof Table];

function prefetch(...names: NamesWith<"GET">[]): string[] {
  return names.map((name) => table[name].path);
}

console.log(prefetch("listTools", "showRules"));`,
    expectedOutput: `[ '/tools', '/rules' ]`
  },
  {
    title: `A decoder for optional fields`,
    task: `Write optional(decoder) that returns undefined for a missing value and hands everything else to the given decoder. Test it with a phone field that is missing, correct and wrong.`,
    hint: `The result type is T | undefined. Only undefined counts as missing, null does not.`,
    solution: `type Decoder<T> = (data: unknown) => T;

const text: Decoder<string> = (data) => {
  if (typeof data === "string") return data;
  throw new Error(\`expected a text, got \${data === null ? "null" : typeof data}\`);
};

const optional = <T>(decode: Decoder<T>): Decoder<T | undefined> => (data) =>
  data === undefined ? undefined : decode(data);

const phone = optional(text);
for (const value of [undefined, "extension 12", null]) {
  try {
    console.log(phone(value) ?? "no phone");
  } catch (error) {
    console.log(String(error));
  }
}`,
    expectedOutput: `no phone
extension 12
Error: expected a text, got null`
  },
  {
    title: `Read all pages`,
    task: `A list endpoint returns { items, next }, where next is the number of the next page or null. Write an async generator allItems(loadPage) that yields every item and requests a page only when it is needed. Stop after the fourth item and show which pages were loaded.`,
    hint: `A loop with a variable for the page number. The consumer uses for await and break.`,
    solution: `interface Page<T> { items: T[]; next: number | null }

async function* allItems<T>(loadPage: (page: number) => Promise<Page<T>>): AsyncGenerator<T> {
  let page: number | null = 1;
  while (page !== null) {
    const { items, next }: Page<T> = await loadPage(page);
    for (const item of items) yield item;
    page = next;
  }
}

const loaded: number[] = [];
async function loadBeds(page: number): Promise<Page<string>> {
  loaded.push(page);
  return { items: [\`bed \${page}a\`, \`bed \${page}b\`], next: page < 5 ? page + 1 : null };
}

const picked: string[] = [];
for await (const bed of allItems(loadBeds)) {
  picked.push(bed);
  if (picked.length === 4) break;
}
console.log(picked.join(", "));
console.log(\`pages: \${loaded.join(", ")}\`);`,
    expectedOutput: `bed 1a, bed 1b, bed 2a, bed 2b
pages: 1, 2`
  },
  {
    title: `Hooks around every request`,
    task: `Write withLog(send, log) that takes a send function and returns one with the same signature. It logs method, path and status, and it logs a failed connection before passing the error on. Do not log query strings.`,
    hint: `new URL(url).pathname gives you the path without the query.`,
    solution: `type Send = (url: string, init: RequestInit) => Promise<Response>;

function withLog(send: Send, log: (line: string) => void): Send {
  return async (url, init) => {
    const what = \`\${init.method ?? "GET"} \${new URL(url).pathname}\`;
    try {
      const response = await send(url, init);
      log(\`\${what} -> \${response.status}\`);
      return response;
    } catch (error) {
      log(\`\${what} -> no answer\`);
      throw error;
    }
  };
}

const send = withLog(async (url) => {
  if (url.includes("well")) throw new TypeError("fetch failed");
  return new Response("[]");
}, console.log);

await send("http://garden.example.test/plots?owner=me", { method: "GET" });
await send("http://garden.example.test/well", {}).catch((error: Error) => console.log(error.message));`,
    expectedOutput: `GET /plots -> 200
GET /well -> no answer
fetch failed`
  }
];

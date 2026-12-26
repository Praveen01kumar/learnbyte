import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Sending a request`,
  level: `intermediate`,
  paragraphs: [
    `Everything known so far flows into one object, a RequestInit with method, headers and body. For a JSON API three things belong together: the body is a string made by JSON.stringify, the header content-type says application/json, and accept says what you would like to get back. Forget the header and many servers answer with 415 or read an empty body.`,
    `Build this object in a function of its own, separate from the sending. It is then a plain calculation that you can test without any network. The class Request helps here: it accepts the same options and lets you read back what would be sent.`
  ],
  analogy: `Pack the parcel on the table, close it, check the address, and then go to the post office. Not all of it at the counter with a queue behind you.`,
  wrongCode: `const booking = { gardener: "Ilse", year: 2027 };

const request = new Request("http://garden.example.test/plots/N7/bookings", {
  method: "POST",
  body: booking,
});`,
  compilerError: `index.ts(5,3): error TS2322: Type '{ gardener: string; year: number; }' is not assignable to type 'BodyInit | null | undefined'.`,
  code: `interface Outgoing {
  method: "GET" | "POST" | "DELETE";
  json?: object;
}

function toInit({ method, json }: Outgoing): RequestInit {
  const headers = new Headers({ accept: "application/json" });
  if (json === undefined) return { method, headers };
  headers.set("content-type", "application/json");
  return { method, headers, body: JSON.stringify(json) };
}

const address = "http://garden.example.test/plots/N7/bookings";
const post = new Request(address, toInit({ method: "POST", json: { gardener: "Ilse", year: 2027 } }));
const get = new Request(address, toInit({ method: "GET" }));

console.log(post.method, post.headers.get("content-type"), await post.text());
console.log(get.method, get.headers.get("content-type"), get.headers.get("accept"));`,
  compilerResult: `No errors.`,
  output: `POST application/json {"gardener":"Ilse","year":2027}
GET null application/json`,
  note: `Creating a Request sends nothing. Only fetch does.`,
  mistakes: [
    `Setting content-type on a GET without a body. Browsers may turn a simple request into one with a preflight for no benefit.`,
    `Writing a token into the code of the client. Take extra headers as a setting, and let the application read the secret from its environment.`
  ],
  edgeCases: [
    `GET with a body is refused by the Request constructor with a TypeError, at run time only. The type RequestInit allows the combination.`
  ],
  subsections: [
    {
      heading: `3.1 A body type for each endpoint`,
      level: `intermediate`,
      paragraphs: [
        `The table already carries the reply as a decoder. The body can be treated the same way: an encoder, a function from the body type to a string. It does real work, calling JSON.stringify, and its parameter type is what the client reads with infer.`,
        `The generic shape in satisfies needs a parameter type that every encoder fits. That is never: a function that accepts NewBooking may be used where someone promises to pass never. With unknown there the table would be refused.`
      ],
      analogy: `The tray at the bakery counter for returned bottles has round holes. It does not say anywhere "bottles only", you see it by trying to put a jar in.`,
      wrongCode: `interface NewBooking {
  gardener: string;
  year: number;
}

interface WithBody {
  body: (value: unknown) => string;
}

const bookPlot = {
  body: (value: NewBooking) => JSON.stringify(value),
} satisfies WithBody;`,
      compilerError: `index.ts(11,3): error TS2322: Type '(value: NewBooking) => string' is not assignable to type '(value: unknown) => string'.
  Types of parameters 'value' and 'value' are incompatible.
    Type 'unknown' is not assignable to type 'NewBooking'.`,
      code: `interface NewBooking { gardener: string; year: number }
interface Complaint { about: string; urgent: boolean }

interface WithBody {
  path: string;
  body: (value: never) => string;
}

const json = <T>() => (value: T): string => JSON.stringify(value);

const posts = {
  bookPlot: { path: "/bookings", body: json<NewBooking>() },
  complain: { path: "/complaints", body: json<Complaint>() },
} satisfies Record<string, WithBody>;

type Posts = typeof posts;
type BodyOf<E> = E extends { body: (value: infer Body) => string } ? Body : never;

function encode<K extends keyof Posts>(name: K, value: BodyOf<Posts[K]>): string {
  const body = posts[name].body as (value: BodyOf<Posts[K]>) => string;
  return \`\${posts[name].path} \${body(value)}\`;
}

console.log(encode("bookPlot", { gardener: "Tarek", year: 2027 }));
console.log(encode("complain", { about: "snails", urgent: false }));`,
      compilerResult: `No errors.`,
      output: `/bookings {"gardener":"Tarek","year":2027}
/complaints {"about":"snails","urgent":false}`,
      note: `The assertion in encode is the price for the generic key. The compiler does not connect name with its own body type inside the function. Callers are checked in full.`
    },
    {
      heading: `3.2 Arguments only where they are needed`,
      level: `advanced`,
      paragraphs: [
        `listPlots() should work without arguments. bookPlot must insist on a plot and a body. One function signature can express both, with a rest parameter whose type is a tuple computed from the endpoint. If the needs are met by an empty object, the tuple has one optional element, otherwise one required element.`,
        `The test for "nothing required" reads {} extends Needs. It is true exactly when all properties of Needs are optional.`
      ],
      analogy: `At the counter for returning keys you just say hello. At the counter for a new contract you are asked for your papers. The same hall, the same kind of window.`,
      wrongCode: `interface NeedsOf {
  listPlots: { signal?: AbortSignal };
  showPlot: { params: { plotId: string }; signal?: AbortSignal };
}

type Args<Needs> = {} extends Needs ? [input?: Needs] : [input: Needs];

declare function call<K extends keyof NeedsOf>(name: K, ...args: Args<NeedsOf[K]>): void;

call("listPlots");
call("showPlot");`,
      compilerError: `index.ts(11,1): error TS2554: Expected 2 arguments, but got 1.`,
      code: `interface NeedsOf {
  listPlots: { page?: number };
  showPlot: { params: { plotId: string } };
  bookPlot: { params: { plotId: string }; body: { gardener: string } };
}

type Args<Needs> = {} extends Needs ? [input?: Needs] : [input: Needs];

function call<K extends keyof NeedsOf>(name: K, ...args: Args<NeedsOf[K]>): string {
  const [input] = args;
  return \`\${name} \${input === undefined ? "without input" : JSON.stringify(input)}\`;
}

console.log(call("listPlots"));
console.log(call("listPlots", { page: 2 }));
console.log(call("showPlot", { params: { plotId: "S3" } }));
console.log(call("bookPlot", { params: { plotId: "S3" }, body: { gardener: "Ilse" } }));`,
      compilerResult: `No errors.`,
      output: `listPlots without input
listPlots {"page":2}
showPlot {"params":{"plotId":"S3"}}
bookPlot {"params":{"plotId":"S3"},"body":{"gardener":"Ilse"}}`,
      note: `The label input before the colon in the tuple shows up in the editor as the name of the parameter. Without it you get something like args_0.`
    }
  ]
};

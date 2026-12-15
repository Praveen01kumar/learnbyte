import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Advanced and real-world: safe parsing layers, assertions and migrating off any`,
  level: `advanced`,
  paragraphs: [
    `Real programs meet unknown data in a handful of places: the HTTP client, the message consumer, the config loader, the webhook endpoint. The pattern that scales is to build one thin layer there that takes unknown and returns either a typed value or a list of problems, and to keep the rest of the code on ordinary types. The snippet below does that for a made-up order-lookup reply. Nothing outside parseOrderReply ever sees an unknown, and nothing inside it ever trusts one.`,
    `The result type is worth a look: Parsed<T = unknown> is a discriminated union, so callers must check ok before touching value, and the compiler enforces it. Reading result.value without the check is TS2339: Property 'value' does not exist on type 'Parsed<OrderReply>', followed by a second line saying it is missing on the failure member. The default type argument = unknown means a bare Parsed means "parsed, but I do not know the shape yet", which is the safest meaning a default can have.`,
    `Error collection is a choice. The first version could throw on the first problem. Returning a list of messages is friendlier for webhooks and forms, where you want to tell the sender everything that is wrong in one response. The price is a little more code, and the benefit is that the caller never needs a try/catch for expected bad input. Exceptions stay reserved for bugs.`
  ],
  analogy: `A customs desk at an airport is a single point where every traveller is checked once, using a clear list. After customs, everyone in the arrivals hall is treated as cleared. If you skipped the desk and checked people at random inside the hall, you would catch some and miss others.`,
  wrongCode: `interface OrderReply { orderId: number; items: string[] }
type Parsed<T = unknown> = { ok: true; value: T } | { ok: false; errors: string[] };
declare function parseOrderReply(text: string): Parsed<OrderReply>;

const result = parseOrderReply('{"orderId": 8, "items": ["pen"]}');
console.log(result.value.orderId);`,
  compilerError: `index.ts(6,20): error TS2339: Property 'value' does not exist on type 'Parsed<OrderReply>'.
  Property 'value' does not exist on type '{ ok: false; errors: string[]; }'.`,
  code: `interface OrderReply { orderId: number; items: string[] }
type Parsed<T = unknown> = { ok: true; value: T } | { ok: false; errors: string[] };

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function parseOrderReply(text: string): Parsed<OrderReply> {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, errors: ["body is not valid JSON"] };
  }
  if (typeof raw !== "object" || raw === null) return { ok: false, errors: ["body is not an object"] };
  const orderId = "orderId" in raw ? raw.orderId : undefined;
  const items = "items" in raw ? raw.items : undefined;
  if (typeof orderId === "number" && isStringList(items)) return { ok: true, value: { orderId, items } };
  return { ok: false, errors: ["orderId must be a number", "items must be a list of strings"] };
}

for (const text of ['{"orderId": 8, "items": ["pen", "ink"]}', '{"orderId": "8"}', "{oops"]) {
  const result = parseOrderReply(text);
  console.log(result.ok ? \`order \${result.value.orderId}: \${result.value.items.join(", ")}\` : result.errors.join("; "));
}`,
  compilerResult: `No errors.`,
  output: `order 8: pen, ink
orderId must be a number; items must be a list of strings
body is not valid JSON`,
  note: `Validate once at the edge, then pass typed values inward. If the same value is re-checked in five functions, the check belongs in the first one.`,
  mistakes: [
    `Writing function parse<T>(text: string): T { return JSON.parse(text); } and calling it a typed parser. It is a cast in a dress: any shape passes, and the T you choose is a guess.`,
    `Validating only the fields you use today. When a new field is added to the interface, nothing updates the guard, and the types drift from reality.`,
    `Catching the failure of JSON.parse and the failure of your own validation in the same way, so a bug in the guard is reported as "invalid input".`
  ],
  edgeCases: [
    `A guard can return true for a value that has extra properties. If you need an exact shape, say so in the guard; TypeScript's structural typing will not care.`,
    `JSON has no undefined, Date, Map or bigint. A guard that checks typeof value === "string" for a date field is validating the transport format, not the Date. Convert after the guard.`,
    `Performance: a hand-written guard is a few property reads per object, far cheaper than the network call that produced the data. For thousands of objects per second, measure before reaching for a schema library, and ask before adding a dependency to this site.`
  ],
  subsections: [
    {
      heading: `6.1 Assertion functions in depth`,
      level: `advanced`,
      paragraphs: [
        `Assertion functions come in two forms. asserts condition (the parameter is a boolean expression) promises that after the call the condition was true. asserts value is T promises that after the call the value has type T. In both cases the function either returns normally, in which case the compiler narrows, or it throws. Many code bases keep one generic helper of each form, assertThat and assertDefined, and use them to turn "I already know this is true" into a checked fact.`,
        `Assertion functions have a unique rule: to use their narrowing effect, the call must be to a name that has an explicit type annotation. A function declaration is fine. A const holding a function without an annotation is not, and the compiler reports TS2775: Assertions require every name in the call target to be declared with an explicit type annotation. In the wrong-way snippet, const check = assertDefined; breaks the link, so the call does nothing for narrowing, and the next line reports that token is possibly undefined.`,
        `You can fix the error by calling assertDefined directly, or by giving the alias an explicit annotation: const check: typeof assertDefined = assertDefined. Use assertion functions for preconditions at the top of a function; use type predicates when the same check is also used in an if.`
      ],
      analogy: `A pilot's pre-flight checklist is a series of statements the pilot must confirm before the plane can take off. If an item fails, the plane does not leave. Once the checklist is complete, the crew treats every item on it as true for the rest of the flight.`,
      wrongCode: `function assertDefined<T>(value: T | undefined, label: string): asserts value is T {
  if (value === undefined) throw new Error(\`\${label} is missing\`);
}

const check = assertDefined;

function chargeLabel(token: string | undefined): string {
  check(token, "token");
  return token.toUpperCase();
}`,
      compilerError: `index.ts(8,3): error TS2775: Assertions require every name in the call target to be declared with an explicit type annotation.
index.ts(9,10): error TS18048: 'token' is possibly 'undefined'.`,
      code: `function assertDefined<T>(value: T | undefined, label: string): asserts value is T {
  if (value === undefined) throw new Error(\`\${label} is missing\`);
}

function assertThat(condition: boolean, message: string): asserts condition {
  if (!condition) throw new RangeError(message);
}

function chargeLabel(token: string | undefined, cents: number): string {
  assertDefined(token, "token");
  assertThat(cents > 0, "cents must be positive");
  return \`\${token.toUpperCase()}:\${cents}\`;
}

console.log(chargeLabel("tok_1", 500));
for (const attempt of [() => chargeLabel(undefined, 500), () => chargeLabel("tok_2", 0)]) {
  try {
    attempt();
  } catch (err) {
    console.log(err instanceof Error ? err.message : "unknown failure");
  }
}`,
      compilerResult: `No errors. chargeLabel narrows token to string and keeps cents as a number; both failure cases throw with the helper's message.`,
      output: `TOK_1:500
token is missing
cents must be positive`,
      note: `Assertion functions are statements, not expressions. You cannot use them inside a condition like if (assertThat(x)), because they return void.`
    },
    {
      heading: `6.2 Type predicates, filter and inferred type predicates (TypeScript 5.5)`,
      level: `advanced`,
      paragraphs: [
        `The best-known use of a type predicate is array.filter. The array method has an overload that accepts a predicate and returns S[]. When you pass an ordinary arrow function, such as (id) => id !== undefined, the compiler picks the other overload and returns the same element type as before, so a number-or-undefined array stays one. The compiler message is the long TS2322: Type '(number | undefined)[]' is not assignable to type 'number[]', with two nested explanation lines.`,
        `Until 5.5, the fix is a named predicate such as isPresent<T>(value: T | undefined): value is T. It is generic, so you write it once and reuse it. TypeScript 5.5 added inferred type predicates: when an arrow function or function expression has a single return expression, no explicit return type and checks a parameter in a way that exactly separates two types, the compiler infers the value is T annotation itself. The boxed snippet is checked on a newer compiler, not on the repo's 5.0.4, so treat it as a preview of what your tools will do once you upgrade.`,
        `Inference is conservative. A test such as (id) => !!id is not inferred as id is number, because the false case also covers the number 0, so the type would be wrong in the false branch. That rule, "if and only if", is why a hand-written predicate is still worth knowing: it lets you state something the compiler cannot prove. Remember that it also lets you state something false.`
      ],
      analogy: `A sieve that is labelled "removes pebbles" tells the cook that what is left in the bowl is only rice. The ordinary version of filter has no label, so the cook cannot assume anything about what remains. A type predicate is the label.`,
      diagram: `// TypeScript 5.5 or newer only. Course material, not usable in this site's code (TypeScript 5.0.4).
const rawIds: (number | undefined)[] = [12, undefined, 40];
const ids: number[] = rawIds.filter((id) => id !== undefined);
// 5.5 infers the arrow function as "(id) => id is number", so this compiles.
// On 5.0.4 the same line is TS2322: Type '(number | undefined)[]' is not assignable to type 'number[]'.`,
      wrongCode: `const rawIds: (number | undefined)[] = [12, undefined, 40];
const ids: number[] = rawIds.filter((id) => id !== undefined);`,
      compilerError: `index.ts(2,7): error TS2322: Type '(number | undefined)[]' is not assignable to type 'number[]'.
  Type 'number | undefined' is not assignable to type 'number'.
    Type 'undefined' is not assignable to type 'number'.`,
      code: `const rawIds: (number | undefined)[] = [12, undefined, 40, undefined];

function isPresent<T>(value: T | undefined): value is T {
  return value !== undefined;
}

const ids: number[] = rawIds.filter(isPresent);
const total = ids.reduce((sum, id) => sum + id, 0);
console.log(ids, total);`,
      compilerResult: `No errors. The named predicate isPresent narrows the filter result to number[].`,
      output: `[ 12, 40 ] 52`,
      note: `Mark any TypeScript 5.5 code in your notes as course only. The repo compiler is 5.0.4, so the Angular build would reject inferred predicates in practice.`
    },
    {
      heading: `6.3 Generic defaults with unknown, Promise<void> and Promise<never>`,
      level: `advanced`,
      paragraphs: [
        `A generic type parameter can have a default, written T = unknown. It is the type used when the caller gives no type argument and none can be inferred. unknown is the best default for a payload or body field, because a caller who forgets to specify the type gets a value they have to narrow, instead of a value that silently behaves like any. In the snippet, Envelope with no argument means Envelope<unknown>, and the wrong-way code that reads loose.body.retries is TS18046: 'loose.body' is of type 'unknown'.`,
        `Promise<never> has a natural home: operations that only ever fail. Promise.reject returns one, and so does a timeout helper that never resolves. Why use never and not void? Because of what Promise.race does with it. race on a Promise<string> and a Promise<never> returns Promise<string>, since never vanishes from the union of possible results. With Promise<void> the result would be string | void, and you would have to handle a result that can never happen.`,
        `Compare that with Promise<void>, which resolves to undefined and carries no data. A shutdown routine, a cache flush and a database migration are Promise<void>. A function that waits and then always rejects is Promise<never>. A function that may resolve with data or reject is Promise<T>. Choosing between these three is a small design decision that changes how every caller reads the signature.`
      ],
      analogy: `A race between a runner and a stopwatch that is rigged to ring only a failure bell: the winner is either the runner's time or a failure, never a second time. Promise<never> is the stopwatch that cannot hand out a prize.`,
      wrongCode: `interface Envelope<T = unknown> { id: string; body: T }

const loose: Envelope = { id: "e1", body: { retries: 2 } };
console.log(loose.body.retries);`,
      compilerError: `index.ts(4,13): error TS18046: 'loose.body' is of type 'unknown'.`,
      code: `interface Envelope<T = unknown> { id: string; body: T }

function wrap<T = unknown>(id: string, body: T): Envelope<T> {
  return { id, body };
}

function timeoutAfter(ms: number): Promise<never> {
  return new Promise((_, reject) => setTimeout(() => reject(new Error(\`timed out after \${ms}ms\`)), ms));
}

async function fetchDelivery(): Promise<string> {
  return "delivered";
}

async function run(): Promise<void> {
  const typed = wrap("e1", { retries: 2 });
  const winner = await Promise.race([fetchDelivery(), timeoutAfter(20)]); // string, the never branch vanishes
  console.log(typed.body.retries, winner.toUpperCase());
}
run();`,
      compilerResult: `No errors. winner is typed string because the Promise<never> branch disappears from the race result.`,
      output: `2 DELIVERED`,
      note: `A timer created for a timeout keeps the Node process alive until it fires. In real code clear it with clearTimeout once the race has been decided.`
    },
    {
      heading: `6.4 Migrating a code base from any to unknown, and the strictness flags that keep it clean`,
      level: `advanced`,
      paragraphs: [
        `Migrations succeed when they are done in layers. Step one is to turn on noImplicitAny and fix every implicit any by annotating parameters, because every one of them was an any you never decided on. Step two is to list the explicit any values, using the no-explicit-any lint rule or a plain search for ": any" and "as any", and rank them by how far the value travels. Step three is to change the ones at boundaries, such as a parser, an HTTP wrapper or an event handler, from any to unknown, and let the compiler show every place that now needs a guard.`,
        `Step four is to add the guards, small and tested, near the boundary. Step five is to turn on the flags that stop the problem coming back. useUnknownInCatchVariables makes catch variables unknown. strictBindCallApply makes bind, call and apply checked, so applyDiscount.bind(null, 1000) returns a function typed (percent: number) => number, and passing "15" is TS2345: Argument of type 'string' is not assignable to parameter of type 'number'. With the flag off the same bind returns any, and the mistake appears in production. Both flags, and noImplicitAny too, are part of "strict".`,
        `Two maintenance notes. First, commit each step separately, so a failure in step three does not hide a gain in step one. Second, keep a small list of allowed any in a comment or in the lint config and review it at the end of every quarter. Code bases that stay clean are the ones where a new any needs an explanation. Performance is not a factor in this decision: the compiler handles any and unknown equally quickly, and the extra work is the guards you write once.`
      ],
      analogy: `Renovating an old house room by room is safer than ripping out all the wiring at once. You test each room, keep the power on elsewhere, and after each step the house is a little safer than before.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true
  }
}`,
      wrongCode: `function applyDiscount(cents: number, percent: number): number {
  return Math.round(cents * (1 - percent / 100));
}

const tenOff = applyDiscount.bind(null, 1000);
console.log(tenOff("15"));`,
      compilerError: `index.ts(6,20): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `function applyDiscount(cents: number, percent: number): number {
  return Math.round(cents * (1 - percent / 100));
}

const fromBasket = applyDiscount.bind(null, 1000); // typed: (percent: number) => number

function fromQueryString(raw: unknown): number {
  const percent = typeof raw === "string" ? Number(raw) : 0;
  return fromBasket(percent);
}

console.log(fromQueryString("15"), fromQueryString(undefined));`,
      compilerResult: `No errors. fromBasket is typed (percent: number) => number; the unknown input is narrowed before the call.`,
      output: `850 1000`,
      note: `Start with the files other people import most. A typed boundary in a shared module removes any from every importer.`
    }
  ]
};

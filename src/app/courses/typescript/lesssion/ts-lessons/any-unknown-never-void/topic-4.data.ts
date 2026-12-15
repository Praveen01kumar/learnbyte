import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. never: the type of things that cannot happen`,
  level: `intermediate`,
  paragraphs: [
    `never is the empty type. No value has it, so a variable of type never can never be initialised and an expression of type never can never produce a result. That sounds useless until you notice how often a program contains a place that "cannot happen": a function that always throws, an infinite loop, the branch of a switch after every case has been handled. never is how TypeScript describes those places, and it lets the compiler check your claim that they cannot happen.`,
    `Two rules describe the whole type. never is assignable to everything, because a value that does not exist can be given any type without risk. And nothing is assignable to never, not even any: const nothing: never = 5 is error TS2322: Type 'number' is not assignable to type 'never'. Together those rules make never the bottom of the type hierarchy, the mirror of unknown at the top. When a function declares : never, the checker also verifies the body. If the end of the function is reachable, it reports TS2534: A function returning 'never' cannot have a reachable end point.`,
    `At run time never emits nothing. It is a pure compile-time marker that says "control does not continue from here". The snippet below uses it for a small, practical case: a startup check that either returns a configuration value or aborts. Because reportFatal returns never, the expression env.REGION ?? reportFatal(...) has type string, not string | never | undefined. The never part vanishes, which is the property that makes the pattern work.`
  ],
  analogy: `A road sign that reads "No exit" at the end of a tunnel under construction tells drivers that the road does not continue. It does not say where they will end up, because the answer is "nowhere". Planning a route through it is a mistake, and a good satnav refuses to do it.`,
  wrongCode: `function reportFatal(message: string): never {
  console.log(message);
}`,
  compilerError: `index.ts(1,40): error TS2534: A function returning 'never' cannot have a reachable end point.`,
  code: `function reportFatal(message: string): never {
  throw new Error(\`fatal: \${message}\`);
}

function loadRegion(env: Record<string, string | undefined>): string {
  return env.REGION ?? reportFatal("REGION is not set");
}

console.log(loadRegion({ REGION: "eu-west" }));
try {
  loadRegion({});
} catch (err) {
  console.log(err instanceof Error ? err.message : "unknown failure");
}`,
  compilerResult: `No errors.`,
  output: `eu-west
fatal: REGION is not set`,
  note: `The error message for the missing-never case is TS2534. The mirror error, for a function that is supposed to return a value and forgets, is TS2355 for a bare function and TS2366 if some paths return.`,
  mistakes: [
    `Using : never for a function that only usually throws. If any path returns, the type is a lie and the compiler flags it (TS2534), or worse, callers assume code after the call is dead.`,
    `Writing function fail() { throw ... } without a return type and expecting never. A function declaration infers void even if it only throws. Annotate : never explicitly.`,
    `Confusing never with void. void functions finish normally and give back undefined; never functions do not finish at all.`
  ],
  edgeCases: [
    `Inference differs by syntax. A function declaration whose body only throws is inferred as void, while a function expression or arrow function that only throws is inferred as never. That inconsistency is historical, so annotate declarations yourself.`,
    `Control-flow analysis treats a call as "ends here" only when every name in the call target has an explicit type annotation. A function declaration qualifies. A const abortA = (m: string): never => ... does not, because the const itself has no annotation; write const abortB: (m: string) => never = ... if you need the narrowing.`,
    `Performance: exhaustiveness checks are free at run time. The only cost is the default branch you keep, which runs only when the data violates the types.`
  ],
  subsections: [
    {
      heading: `4.1 Functions that never return: never versus void`,
      level: `beginner`,
      paragraphs: [
        `A function can fail to return in three ways: it throws, it loops forever, or it ends the process (the kind of function you would call exit or abort in other languages). All three are never. A function that returns normally but has nothing to give back is void. The difference shows in the surrounding code. After a call to a void function, execution continues and the compiler cannot say anything new. After a call to a never function, execution does not continue, so the compiler marks the rest of that path as unreachable and narrows accordingly.`,
        `That narrowing is the practical payoff. In firstChar, the if branch calls abort("no text") and then falls out of the if block. Because abort returns never, the compiler knows the only way to reach the next line is for text to have been defined, so text is string there. Swap abort for logAndContinue and the compiler has to assume the code carries on with text still possibly undefined, which gives you TS18048: 'text' is possibly 'undefined'.`,
        `This is why guard helpers such as "invariant", "assertDefined" and "unreachable" are declared with never or with an asserts clause, not with void. A void-returning guard checks something and then hands the compiler no new information. The next subtopics build on this with exhaustive switches.`
      ],
      analogy: `Compare a door with a sign "Staff only" to a trapdoor. Walk through the first and you are still somewhere in the building. Step on the second and you are not in the corridor any more. never is the trapdoor.`,
      wrongCode: `function logAndContinue(reason: string): void {
  console.log("noted:", reason);
}

function firstChar(text: string | undefined): string {
  if (text === undefined) {
    logAndContinue("no text");
  }
  return text.charAt(0);
}`,
      compilerError: `index.ts(9,10): error TS18048: 'text' is possibly 'undefined'.`,
      code: `function abort(reason: string): never {
  throw new Error(reason);
}

function firstChar(text: string | undefined): string {
  if (text === undefined) {
    abort("no text");
  }
  return text.charAt(0); // text is string here: abort never comes back
}

console.log(firstChar("alert"));
try {
  firstChar(undefined);
} catch (err) {
  console.log(err instanceof Error ? err.message : "unknown failure");
}`,
      compilerResult: `No errors. After abort(...), text is narrowed to string; with the void helper the same code fails with TS18048.`,
      output: `a
no text`,
      note: `For narrowing to work, the never function must be a declaration or a variable with an explicit function type. An unannotated const holding an arrow function is not enough.`
    },
    {
      heading: `4.2 Exhaustiveness checking with switch and assertNever`,
      level: `intermediate`,
      paragraphs: [
        `Suppose a payment moves through four states: pending, paid, failed, refunded. You model it as a discriminated union, where every member carries a literal kind field. A switch on state.kind narrows the union one case at a time. Inside case "paid", state is the paid member with its receiptId. After every case has been handled, the remaining type in default is what is left of the union, and when you have covered everything, what is left is never.`,
        `assertNever exploits that. It takes a parameter of type never, so you can only call it with a value the compiler thinks cannot exist. If a case is missing, the leftover member of the union is passed to it, and tsc complains at the call: Argument of type '{ kind: "refunded"; cents: number; }' is not assignable to parameter of type 'never'. That is the compile-time safety net. The throw inside is the run-time safety net, for the day when data from an API contains a kind your type never mentioned.`,
        `This pays off when the union grows. Add a "disputed" member and every function with an assertNever default stops compiling until you decide what to do in each. There are two other ways to get the same check. If a function has an explicit return type and no default, a missing case gives TS2366: Function lacks ending return statement and return type does not include 'undefined'. And since TypeScript 4.9 you can write state satisfies never in the default branch instead of calling a helper, which verifies the same thing without a function call. Both are valid; assertNever is the one that also protects the runtime.`
      ],
      analogy: `Before a flight, the cabin crew walks the aisle with a checklist: seat belts, tray tables, bags stowed. If a row is missing from the checklist, the plane does not leave. assertNever is that missing-row alarm for your cases.`,
      wrongCode: `type PaymentState =
  | { kind: "pending" }
  | { kind: "paid"; receiptId: string }
  | { kind: "failed"; reason: string }
  | { kind: "refunded"; cents: number };

function assertNever(value: never): never {
  throw new Error(\`unhandled state: \${JSON.stringify(value)}\`);
}

function describeState(state: PaymentState): string {
  switch (state.kind) {
    case "pending": return "waiting for the bank";
    case "paid": return \`paid, receipt \${state.receiptId}\`;
    case "failed": return \`failed: \${state.reason}\`;
    default: return assertNever(state);
  }
}`,
      compilerError: `index.ts(16,33): error TS2345: Argument of type '{ kind: "refunded"; cents: number; }' is not assignable to parameter of type 'never'.`,
      code: `type PaymentState =
  | { kind: "pending" }
  | { kind: "paid"; receiptId: string }
  | { kind: "failed"; reason: string }
  | { kind: "refunded"; cents: number };

function assertNever(value: never): never {
  throw new Error(\`unhandled state: \${JSON.stringify(value)}\`);
}

function describeState(state: PaymentState): string {
  switch (state.kind) {
    case "pending": return "waiting for the bank";
    case "paid": return \`paid, receipt \${state.receiptId}\`;
    case "failed": return \`failed: \${state.reason}\`;
    case "refunded": return \`refunded \${state.cents / 100}\`;
    default: return assertNever(state);
  }
}

console.log(describeState({ kind: "paid", receiptId: "R-204" }));
console.log(describeState({ kind: "refunded", cents: 1850 }));`,
      compilerResult: `No errors. Both calls resolve to the right branch; the version without the refunded case does not compile.`,
      output: `paid, receipt R-204
refunded 18.5`,
      note: `Compile-time exhaustiveness only protects you from your own types. Data coming from outside needs the throw in assertNever and, better, validation at the boundary.`
    },
    {
      heading: `4.3 Where never comes from: narrowing, unions, intersections and empty arrays`,
      level: `intermediate`,
      paragraphs: [
        `You rarely write never yourself. It appears when the checker does set arithmetic. Narrow a union until nothing is left and you have never, which is exactly what happens in the default branch of a complete switch. Take a union with never in it and never disappears, because "a value that is either this or nothing" is just "this": "paid" | "failed" | never is "paid" | "failed". The type never is the identity for union, the way zero is for addition.`,
        `Intersections go the other way. An intersection keeps only the values that belong to all its members, so string & number has no values and the compiler reduces it to never. Since TypeScript 3.9 the same reduction happens for object types whose discriminant properties disagree: { kind: "a" } & { kind: "b" } is never, because no object can have a kind equal to both "a" and "b". Intersections of unrelated string literals such as "paid" & "pending" reduce the same way.`,
        `The third source is an empty array literal. A function that does return [] with no annotation is inferred to return never[], an array that can hold nothing, and the first push on it fails: Argument of type 'string' is not assignable to parameter of type 'never'. The fix is to annotate the return type or the variable, as the right-way snippet does. A local const arr = [] behaves differently, using the "evolving array" rules of noImplicitAny, so it does not produce the same error.`
      ],
      analogy: `Mixing a set of red cards with a set of blue cards and keeping only the cards that are both red and blue leaves an empty hand. That empty hand is never. Adding nothing to a hand of cards leaves it exactly as it was, which is why never vanishes from a union.`,
      wrongCode: `function emptyBatch() {
  return [];
}

const batch = emptyBatch();
batch.push("order-1");`,
      compilerError: `index.ts(6,12): error TS2345: Argument of type 'string' is not assignable to parameter of type 'never'.`,
      code: `type Settled = "paid" | "failed";
type Pending = "pending";
type Overlap = Settled & Pending; // never: no value belongs to both sets
type Widened = Settled | never;   // collapses back to "paid" | "failed"

function emptyBatch(): string[] {
  return [];
}

const batch = emptyBatch();
batch.push("order-1");
const widened: Widened = "paid";
const impossible = (value: Overlap): string => \`unreachable \${value}\`;
console.log(batch, widened, typeof impossible);`,
      compilerResult: `No errors. Overlap resolves to never, and the union with never collapses; Widened still accepts "paid".`,
      output: `[ 'order-1' ] paid function`,
      note: `If a type you built turns out to be never, look for a property or literal that two parts of an intersection define differently. The error is usually in the type, not at the use site.`
    },
    {
      heading: `4.4 Unreachable code and allowUnreachableCode`,
      level: `intermediate`,
      paragraphs: [
        `After a return, throw, break, continue or a call to a never function, any further statements in the same block cannot run. TypeScript detects this during control-flow analysis and has three behaviours, controlled by allowUnreachableCode. When the option is left unset (the default), unreachable code is reported to your editor as a greyed-out hint, but tsc builds happily. When it is true, no diagnostics at all. When it is false, you get error TS7027: Unreachable code detected.`,
        `Setting it to false is a cheap way to catch real mistakes. The usual one is a log line or cleanup statement placed after a return, which looks right during a quick review but never runs. The right-way snippet moves the log before the return and keeps a never-typed polling loop, where the compiler is satisfied that the end of the function is not reachable because while (true) has no exit apart from the throw.`,
        `One subtlety: unreachable code diagnostics are about syntax and control flow, not about types. The checker does not decide a branch is dead because an if condition is "always false" for some data. It knows return, throw and never calls are dead ends and it knows while (true). Everything else counts as reachable, even an if (false).`
      ],
      analogy: `Writing instructions on the back of a page that is stapled shut: the words are fine, but no reader will ever see them. allowUnreachableCode false is the colleague who notices the staple.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "allowUnreachableCode": false
  }
}`,
      wrongCode: `function pickLevel(code: number): string {
  return code >= 500 ? "error" : "info";
  console.log("picked level for", code);
}`,
      compilerError: `index.ts(3,3): error TS7027: Unreachable code detected.`,
      code: `function pickLevel(code: number): string {
  console.log("picking level for", code);
  return code >= 500 ? "error" : "info";
}

function pollForever(read: () => string | undefined): never {
  while (true) {
    if (read() === "stop") throw new Error("shutdown requested");
  }
}

console.log(pickLevel(503));
let calls = 0;
try {
  pollForever(() => (++calls < 3 ? "tick" : "stop"));
} catch (err) {
  console.log(err instanceof Error ? err.message : "unknown failure", calls);
}`,
      compilerResult: `No errors. With allowUnreachableCode set to false, the log line must come before the return, or it is removed.`,
      output: `picking level for 503
error
shutdown requested 3`,
      note: `Unreachable code is usually a symptom, not the problem. Check whether the return came too early or the logging came too late.`
    }
  ]
};

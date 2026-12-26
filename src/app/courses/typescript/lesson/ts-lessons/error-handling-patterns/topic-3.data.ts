import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Error classes that carry facts`,
  level: `intermediate`,
  paragraphs: [
    `A plain Error has a message, and messages are for people. As soon as code has to react to an error, it needs data: which machine, which limit, what kind of problem. A class that extends Error has room for that and works with instanceof.`,
    `Three things belong in it. A name, since the default name of every subclass is still "Error". The facts as readonly properties. And the original error, if there was one, as cause. The Error constructor accepts { cause } as its second argument since ES2022, and the property is typed unknown, as anything can be thrown.`,
    `When do you wrap at all? At the border between two layers. A low-level message such as "bad checksum" means little three floors up. "Cannot start roast 7" with the checksum error as its cause gives both readers what they need.`
  ],
  analogy: `A good incident report names the machine and the shift on its first page. The technician's original note is stapled behind it, not retyped from memory.`,
  wrongCode: `class RoasterError extends Error {
  constructor(message: string, readonly batch: number) {
    super(message);
  }
}

const failure: Error = new RoasterError("drum stopped", 7);
console.log(failure.batch);`,
  compilerError: `index.ts(8,21): error TS2339: Property 'batch' does not exist on type 'Error'.`,
  code: `class RoasterError extends Error {
  override readonly name = "RoasterError";
  constructor(message: string, readonly batch: number, options?: ErrorOptions) {
    super(message, options);
  }
}

function readProfile(checksum: number): string {
  if (checksum !== 42) throw new Error("bad checksum");
  return "light roast";
}

function startRoast(batch: number, checksum: number): string {
  try {
    return readProfile(checksum);
  } catch (error) {
    throw new RoasterError(\`Cannot start roast \${batch}\`, batch, { cause: error });
  }
}

try {
  startRoast(7, 41);
} catch (error) {
  if (error instanceof RoasterError) {
    console.log(String(error), "| batch", error.batch);
    console.log("cause:", error.cause instanceof Error ? error.cause.message : "none");
  }
}`,
  compilerResult: `No errors.`,
  output: `RoasterError: Cannot start roast 7 | batch 7
cause: bad checksum`,
  note: `ErrorOptions is a type from the ES2022 library. Passing it through saves you from inventing your own parameter for the cause.`,
  mistakes: [
    `Putting facts into the message only. Someone will then search it with a regular expression, and a corrected typo breaks the program.`,
    `Creating a class for each message. Create one when some catch block has to treat the case differently.`
  ],
  edgeCases: [
    `With target ES5 instanceof fails for classes that extend Error, because the emitted code loses the prototype. From ES2015 on it works.`
  ],
  subsections: [
    {
      heading: `3.1 A closed family of errors`,
      level: `intermediate`,
      paragraphs: [
        `Within one module the set of possible errors is known. Give each class a code with a literal type and form a union of the classes. A switch over code then narrows to the right class, and a missing case is a compile error.`,
        `The entrance to this world is a type guard. The catch variable is unknown, and one function decides if it belongs to the family. All others go up.`
      ],
      analogy: `A hospital has a card for each known emergency, blue, red, yellow. The cards fit on one ring, and if a new colour is added, every ward gets it.`,
      wrongCode: `class DockEmpty extends Error { readonly code = "empty"; }
class CardBlocked extends Error { readonly code = "blocked"; }
class DockOffline extends Error { readonly code = "offline"; }
type HireError = DockEmpty | CardBlocked | DockOffline;

function advice(error: HireError): string {
  switch (error.code) {
    case "empty": return "walk to the next dock";
    case "blocked": return "call the office";
  }
}`,
      compilerError: `index.ts(6,36): error TS2366: Function lacks ending return statement and return type does not include 'undefined'.`,
      code: `class DockEmpty extends Error {
  readonly code = "empty";
  constructor(readonly nextDock: string) { super("no bikes left"); }
}
class CardBlocked extends Error {
  readonly code = "blocked";
}
type HireError = DockEmpty | CardBlocked;

const isHireError = (error: unknown): error is HireError =>
  error instanceof DockEmpty || error instanceof CardBlocked;

function advice(error: HireError): string {
  switch (error.code) {
    case "empty": return \`walk to \${error.nextDock}\`;
    case "blocked": return \`call the office (\${error.message})\`;
  }
}

for (const problem of [new DockEmpty("Mill Lane"), new CardBlocked("unpaid ride"), new Error("bug")]) {
  try {
    throw problem;
  } catch (error) {
    console.log(isHireError(error) ? advice(error) : "not ours, pass it on");
  }
}`,
      compilerResult: `No errors.`,
      output: `walk to Mill Lane
call the office (unpaid ride)
not ours, pass it on`,
      note: `The compiler does not check the body of the guard. When you add a class to the union, add it there as well.`
    },
    {
      heading: `3.2 Following the chain of causes`,
      level: `advanced`,
      paragraphs: [
        `If every border adds one layer, you get a chain: request failed, stock could not be read, connection refused. For the log you want all of it on one line. For decisions you sometimes want to know whether a certain error sits anywhere in the chain.`,
        `Since cause is unknown, each step needs a check. Limit the depth as well. Nothing prevents an object from being its own cause, and an endless loop in the error reporter is a poor way to end the day.`
      ],
      analogy: `"Why is the train late?" The signal failed. "Why?" A cable was cut. "Why?" Roadworks. You stop asking when you get a shrug instead of an answer.`,
      wrongCode: `function rootMessage(error: Error): string {
  return error.cause ? error.cause.message : error.message;
}`,
      compilerError: `index.ts(2,36): error TS2339: Property 'message' does not exist on type '{}'.`,
      code: `function chainOf(error: unknown, limit = 10): string[] {
  const messages: string[] = [];
  let current = error;
  while (current !== undefined && messages.length < limit) {
    messages.push(current instanceof Error ? current.message : String(current));
    current = current instanceof Error ? current.cause : undefined;
  }
  return messages;
}

const socket = new Error("connection refused");
const stock = new Error("stock could not be read", { cause: socket });
const page = new Error("order page failed", { cause: stock });

console.log(chainOf(page).join(" <- "));
console.log(chainOf("just a string"));

const loop = new Error("round and round");
loop.cause = loop;
console.log(chainOf(loop, 3).length);`,
      compilerResult: `No errors.`,
      output: `order page failed <- stock could not be read <- connection refused
[ 'just a string' ]
3`,
      note: `Node prints causes on its own when you pass the error object to console.error. Interpolating it into a string loses them.`
    },
    {
      heading: `3.3 Errors that turn into empty objects`,
      level: `intermediate`,
      paragraphs: [
        `Send an error through JSON.stringify and what comes out is {}. The properties message and stack exist, but they are not enumerable, so they are skipped. The type does not warn you, as JSON.stringify accepts any value. Structured logs full of empty braces come from this line.`,
        `Convert on purpose. An interface for the logged form gives you control over what leaves the process, and that is a good thing: the stack belongs in your log and never in an answer to a client.`
      ],
      analogy: `You photocopy a letter written in invisible ink. The copier works perfectly, and the page is white.`,
      wrongCode: `const failure = new Error("label printer out of tape");
console.log(JSON.stringify({ level: "error", failure }));`,
      compilerError: `No compiler error. At runtime:
{"level":"error","failure":{}}`,
      code: `interface LoggedError {
  name: string;
  message: string;
  cause?: LoggedError;
}

function toLogged(error: unknown): LoggedError {
  if (!(error instanceof Error)) return { name: "NonError", message: String(error) };
  const logged: LoggedError = { name: error.name, message: error.message };
  if (error.cause !== undefined) logged.cause = toLogged(error.cause);
  return logged;
}

const failure = new Error("label printer out of tape", { cause: new RangeError("tape 0 m") });
console.log(JSON.stringify({ level: "error", failure: toLogged(failure) }));`,
      compilerResult: `No errors.`,
      output: `{"level":"error","failure":{"name":"Error","message":"label printer out of tape","cause":{"name":"RangeError","message":"tape 0 m"}}}`,
      note: `Your own fields, such as batch in the roaster example, are normal properties and do show up in JSON. That makes the missing message even more confusing.`
    }
  ]
};

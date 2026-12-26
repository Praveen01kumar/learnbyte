import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Unknown in catch blocks`,
  level: `intermediate`,
  paragraphs: [
    `JavaScript lets you throw anything: an Error, a string, an object, undefined. So the variable in a catch block may hold anything, and unknown is its correct type. Since TypeScript 4.4 the option useUnknownInCatchVariables, part of strict, makes that the default. Before, it was any, and error.message compiled no matter what had been thrown.`,
    `You cannot declare catch (error: TypeError). The language has no way of selecting errors by type at that point, and TypeScript allows only any or unknown as an annotation. You sort them inside the block.`,
    `The function signature is silent about errors as well. No type tells you what a function throws, one more reason to treat the caught value as a stranger.`
  ],
  analogy: `A net under the trapeze catches the artist, his hat, and a pigeon that happened to fly by. Look into it before you call the doctor.`,
  wrongCode: `function loadPlaylist(name: string): string {
  if (name === "") throw new RangeError("empty name");
  return \`playing \${name}\`;
}

try {
  loadPlaylist("");
} catch (error) {
  console.log(error.message);
}`,
  compilerError: `index.ts(9,15): error TS18046: 'error' is of type 'unknown'.`,
  code: `function loadPlaylist(name: string): string {
  if (name === "") throw new RangeError("empty name");
  if (name === "live") throw "stream is offline";
  return \`playing \${name}\`;
}

for (const name of ["jazz", "", "live"]) {
  try {
    console.log(loadPlaylist(name));
  } catch (error) {
    if (error instanceof RangeError) {
      console.log("please enter a name:", error.message);
    } else {
      console.log("unexpected:", String(error));
    }
  }
}`,
  compilerResult: `No errors.`,
  output: `playing jazz
please enter a name: empty name
unexpected: stream is offline`,
  note: `Handle what you recognise, and pass on or report the rest. An else branch that swallows everything hides programming errors.`,
  mistakes: [
    `Writing catch (error: any) to get the old behaviour back. You also get the old crashes back, inside your error handling of all places.`,
    `Asserting error as Error. Libraries that throw strings or plain objects do exist.`
  ],
  edgeCases: [
    `Errors from another realm, such as an iframe or a vm context, fail instanceof Error although they look like errors. Checking for a string property message is the more tolerant test.`
  ],
  subsections: [
    {
      heading: `4.1 One helper for error messages`,
      level: `intermediate`,
      paragraphs: [
        `Four lines in each catch block get boring. Put the distinction into a function that takes unknown and returns a string, and use it everywhere. It has to be tolerant itself: whatever arrives, it must not throw.`,
        `A second helper that returns a real Error is useful if you want to rethrow or keep a stack trace. The option cause, part of ES2022, preserves the original value.`
      ],
      analogy: `At the emergency desk one person translates everything callers say into the same short form. The teams outside then read only that.`,
      wrongCode: `function messageOf(error: unknown): string {
  return error.message ?? "unknown problem";
}`,
      compilerError: `index.ts(2,10): error TS18046: 'error' is of type 'unknown'.`,
      code: `function messageOf(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  if (typeof error === "object" && error !== null && "message" in error) {
    return String(error.message);
  }
  return "unknown problem";
}

function toError(thrown: unknown): Error {
  return thrown instanceof Error ? thrown : new Error(messageOf(thrown), { cause: thrown });
}

console.log(messageOf(new Error("disk full")));
console.log(messageOf("timeout"));
console.log(messageOf({ message: "quota exceeded", code: 7 }));
console.log(messageOf(undefined));
console.log(toError({ code: 7, message: "quota exceeded" }).cause);`,
      compilerResult: `No errors.`,
      output: `disk full
timeout
quota exceeded
unknown problem
{ code: 7, message: 'quota exceeded' }`,
      note: `Keep the helper free of logging and other side effects. Then you can test it with a table of odd values in a few lines.`
    },
    {
      heading: `4.2 Rejected promises`,
      level: `intermediate`,
      paragraphs: [
        `With await a rejected promise lands in the same catch block, and the variable is unknown. With the method form it is different: the parameter of the callback in promise.catch is declared as any in the library, and the strict option does not change that.`,
        `Annotate the parameter yourself. (reason: unknown) => ... is allowed, since a function that accepts everything fits everywhere.`
      ],
      analogy: `The front door has a chain and the back door does not. Burglars do not care which one you were proud of.`,
      wrongCode: `async function berthNumber(ship: string): Promise<number> {
  if (ship === "Aurora") throw new Error("still at sea");
  return 4;
}

berthNumber("Aurora").catch((reason: unknown) => console.log(reason.message));`,
      compilerError: `index.ts(6,62): error TS18046: 'reason' is of type 'unknown'.`,
      code: `async function berthNumber(ship: string): Promise<number> {
  if (ship === "Aurora") throw new Error("still at sea");
  return 4;
}

function explain(ship: string): (reason: unknown) => string {
  return (reason) => \`\${ship}: \${reason instanceof Error ? reason.message : "no reason given"}\`;
}

const lines = await Promise.all(
  ["Aurora", "Petrel"].map((ship) =>
    berthNumber(ship).then((berth) => \`\${ship}: berth \${berth}\`, explain(ship)),
  ),
);
console.log(lines.join("\\n"));`,
      compilerResult: `No errors.`,
      output: `Aurora: still at sea
Petrel: berth 4`,
      note: `Promise.allSettled has the same gap: the property reason of a rejected result is any. Copy it into an unknown constant.`
    }
  ]
};

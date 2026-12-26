import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Catching only what you can handle`,
  level: `beginner`,
  paragraphs: [
    `A catch block receives everything: the failure you had in mind, a typo in your own code, running out of stack space. You cannot restrict it in its head, since only any and unknown are allowed as an annotation there. The selection happens inside, and its last line should be throw error for whatever you did not recognise.`,
    `So a catch block has three legitimate jobs. It handles a failure and the program goes on. It adds information and throws again. Or it stands at the very top, reports, and ends the request or the process. If a block does none of these, delete it. An error that travels upwards without being touched is not neglected, it is on its way to the person in charge.`
  ],
  analogy: `The receptionist signs for letters addressed to the hotel. A summons for a guest she passes on. She does not put it in a drawer because it looks unpleasant.`,
  wrongCode: `function parseLanguagePack(text: string): Map<string, string> {
  try {
    return new Map(Object.entries(JSON.parse(text)));
  } catch (error: SyntaxError) {
    return new Map();
  }
}`,
  compilerError: `index.ts(4,19): error TS1196: Catch clause variable type annotation must be 'any' or 'unknown' if specified.`,
  code: `function parseLanguagePack(text: string): Record<string, string> {
  try {
    if (text === "") throw new RangeError("empty language pack");
    return JSON.parse(text) as Record<string, string>;
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.log("pack is damaged, using built-in texts");
      return { hello: "Hello" };
    }
    throw error;
  }
}

console.log(parseLanguagePack('{"hello":"Ahoj"}').hello);
console.log(parseLanguagePack("{hello").hello);
try {
  parseLanguagePack("");
} catch (error) {
  console.log("top level:", error instanceof Error ? error.message : "unknown");
}`,
  compilerResult: `No errors.`,
  output: `Ahoj
pack is damaged, using built-in texts
Hello
top level: empty language pack`,
  note: `throw error passes on the same object with its original stack. throw new Error(String(error)) replaces both.`,
  mistakes: [
    `Logging and rethrowing in every layer. One failure then appears five times in the log and looks like five.`,
    `An empty catch block. If ignoring is right, say why in a comment, and check that it really is the failure you mean.`
  ],
  edgeCases: [
    `catch without a variable is allowed since ES2019 and fits when any failure leads to the same answer, for example return undefined.`
  ],
  subsections: [
    {
      heading: `2.1 Keep the try block small`,
      level: `beginner`,
      paragraphs: [
        `The more lines a try block holds, the more unrelated failures end up in the same catch. If the block says "file is invalid", but one of the lines contains a bug of your own, you will tell users for weeks that their files are broken.`,
        `Put only the call that may fail inside. Declare the variable before the block or, nicer, move the attempt into a function of its own that returns a value or undefined.`
      ],
      analogy: `You think one egg in the carton is bad. Break each into a cup first. If you break all of them into the cake batter, you know only that something in there smells.`,
      wrongCode: `interface Playbill { title: string; cast?: string[] }

function castSize(text: string): string {
  try {
    const bill = JSON.parse(text) as Playbill;
    return \`\${bill.title}: \${bill.cast!.length} actors\`;
  } catch {
    return "this file is not valid JSON";
  }
}

console.log(castSize('{"title":"Low Water"}'));`,
      compilerError: `No compiler error. At runtime:
this file is not valid JSON`,
      code: `interface Playbill { title: string; cast?: string[] }

function tryParse(text: string): Playbill | undefined {
  try {
    return JSON.parse(text) as Playbill;
  } catch {
    return undefined;
  }
}

function castSize(text: string): string {
  const bill = tryParse(text);
  if (bill === undefined) return "this file is not valid JSON";
  return \`\${bill.title}: \${bill.cast?.length ?? 0} actors\`;
}

console.log(castSize('{"title":"Low Water"}'));
console.log(castSize('{"title":'));`,
      compilerResult: `No errors.`,
      output: `Low Water: 0 actors
this file is not valid JSON`,
      note: `In the first version the file was fine. The exclamation mark was the bug, and the broad catch block gave it an alibi. In real code you would also check the shape of the parsed value.`
    },
    {
      heading: `2.2 Rejections that slip past the catch`,
      level: `intermediate`,
      paragraphs: [
        `In an async function try only covers what happens while you are inside the block. return load() leaves the block immediately with a promise that is still pending. When it rejects later, the catch is no longer responsible and the error goes to your caller.`,
        `return await load() waits inside the block. The two words look redundant, and outside of try they nearly are. Inside try they decide whether your handler exists.`
      ],
      analogy: `You leave the goods entrance as soon as the lorry is in the yard. If the crate breaks while it is being unloaded, you are not there to sign the damage report.`,
      wrongCode: `async function loadSeatMap(hall: string): Promise<string> {
  await Promise.resolve();
  throw new Error(\`no seat map for \${hall}\`);
}

async function seatMapOrBlank(hall: string): Promise<string> {
  try {
    return loadSeatMap(hall);
  } catch {
    return "blank map";
  }
}

console.log(await seatMapOrBlank("balcony"));`,
      compilerError: `No compiler error. At runtime:
Error: no seat map for balcony`,
      code: `async function loadSeatMap(hall: string): Promise<string> {
  await Promise.resolve();
  throw new Error(\`no seat map for \${hall}\`);
}

async function seatMapOrBlank(hall: string): Promise<string> {
  try {
    return await loadSeatMap(hall);
  } catch {
    return "blank map";
  }
}

console.log(await seatMapOrBlank("balcony"));`,
      compilerResult: `No errors.`,
      output: `blank map`,
      note: `The typescript-eslint rule return-await has a setting that asks for await exactly inside try blocks and nowhere else.`
    }
  ]
};

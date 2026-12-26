import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Assertion functions`,
  level: `intermediate`,
  paragraphs: [
    `A predicate asks a question. An assertion function makes a demand: either the condition holds, or an exception is thrown. The return type is written asserts value is Type. If the call returns, everything after it sees the narrowed type, with no if and no nesting.`,
    `This suits setup code and the first lines of a function, where a wrong value means that carrying on is pointless. For input that is often wrong, such as a form, prefer a predicate or a result object. Exceptions make poor form messages.`,
    `The function returns nothing. A return statement with a value is an error, because the information lies in the fact that it returned at all.`
  ],
  analogy: `The turnstile at a station either lets you through or it does not. Nobody on the platform is asked for a ticket, since the only way to the platform leads through the turnstile.`,
  wrongCode: `interface Mixer {
  channels: number;
}

function requireMixer(value: Mixer | undefined): void {
  if (value === undefined) {
    throw new Error("no mixer connected");
  }
}

function describe(mixer: Mixer | undefined): string {
  requireMixer(mixer);
  return \`\${mixer.channels} channels\`;
}`,
  compilerError: `index.ts(13,13): error TS18048: 'mixer' is possibly 'undefined'.`,
  code: `interface Mixer {
  channels: number;
}

function requireMixer(value: Mixer | undefined): asserts value is Mixer {
  if (value === undefined) {
    throw new Error("no mixer connected");
  }
}

function describe(mixer: Mixer | undefined): string {
  requireMixer(mixer);
  return \`\${mixer.channels} channels\`;
}

console.log(describe({ channels: 16 }));
try {
  describe(undefined);
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
  compilerResult: `No errors.`,
  output: `16 channels
no mixer connected`,
  note: `Forget the throw and the compiler does not notice. An assertion function with an empty body is legal and makes every value look valid.`,
  mistakes: [
    `Using the function inside a condition. It returns undefined, so if (requireMixer(x)) is never true.`,
    `Making it async. The narrowing applies as soon as the call returns, and a promise returns before anything was checked. TypeScript does not allow a predicate inside Promise either.`
  ],
  edgeCases: [
    `Pass the literal false to a function declared with asserts condition and the compiler treats everything after the call as unreachable.`
  ],
  subsections: [
    {
      heading: `3.1 Asserting any condition`,
      level: `intermediate`,
      paragraphs: [
        `The shorter form asserts condition does not name a type. It says that the expression you passed was truthy. The compiler then treats the code below as if it stood inside an if with the same expression, so all the usual narrowing rules apply.`,
        `One function of this kind is enough for a project. It reads like a sentence and it documents assumptions in the place where they matter.`
      ],
      analogy: `Before starting the saw, a carpenter says aloud: "guard is down, nobody is behind me". If one of these is not true, nothing starts. From there on both are taken for granted.`,
      wrongCode: `function invariant(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}

function overtime(hours: number | undefined): number {
  invariant(hours !== undefined, "hours missing");
  return hours - 40;
}`,
      compilerError: `index.ts(9,10): error TS18048: 'hours' is possibly 'undefined'.`,
      code: `function invariant(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function overtime(hours: number | string | undefined): number {
  invariant(hours !== undefined, "hours missing");
  invariant(typeof hours === "number", "hours must be a number");
  return Math.max(hours - 40, 0);
}

console.log(overtime(46), overtime(0));
try {
  overtime("46");
} catch (error) {
  console.log(String(error));
}`,
      compilerResult: `No errors.`,
      output: `6 0
Error: hours must be a number`,
      note: `Node's built-in assert function from node:assert is typed in exactly this way, so it narrows as well.`
    },
    {
      heading: `3.2 Why TS2775 appears`,
      level: `advanced`,
      paragraphs: [
        `The compiler has to know that a call is an assertion while it builds the control flow, before it infers types. Therefore each name in the call must have an explicit type. A function declaration has one. A const with an arrow function has none unless you annotate it.`,
        `The same applies to methods: calling checks.port(value) works if checks is a class instance or an object with a declared type. The remedy is to write a type for the function and annotate the const with it.`
      ],
      analogy: `The fire brigade has to know which doors are fire doors before the alarm goes off. There is no time to open each and look at how thick it is.`,
      wrongCode: `const assertPort = (value: number): asserts value is 80 | 443 => {
  if (value !== 80 && value !== 443) throw new Error(\`port \${value} is closed\`);
};

function open(port: number): 80 | 443 {
  assertPort(port);
  return port;
}`,
      compilerError: `index.ts(6,3): error TS2775: Assertions require every name in the call target to be declared with an explicit type annotation.
index.ts(7,3): error TS2322: Type 'number' is not assignable to type '80 | 443'.`,
      code: `type WebPort = 80 | 443;
type AssertPort = (value: number) => asserts value is WebPort;

const assertPort: AssertPort = (value) => {
  if (value !== 80 && value !== 443) throw new Error(\`port \${value} is closed\`);
};

function open(port: number): WebPort {
  assertPort(port);
  return port;
}

console.log(open(443));
try {
  open(8080);
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
      compilerResult: `No errors.`,
      output: `443
port 8080 is closed`,
      note: `When you see TS2775 there is usually a second error below it, saying that the value is not narrowed. Fix the first and both are gone.`
    }
  ]
};

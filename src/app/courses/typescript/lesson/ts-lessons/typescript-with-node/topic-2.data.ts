import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Settings from the environment`,
  level: `beginner`,
  paragraphs: [
    `A service gets its settings from outside: which port to listen on, how much to log, where to put files. Node exposes the environment as process.env, and its type is honest. Every name you ask for is string | undefined, because the compiler cannot know what the operating system will hand over.`,
    `Resist the urge to spread process.env through the code. Read it in one function that turns the loose dictionary into an object with proper types: a number for the port, a union for the log level. The rest of the program receives that object and never sees a raw string.`,
    `Make the function take the environment as a parameter of type NodeJS.ProcessEnv. A test can then pass a small literal, and you do not have to change global state to try out a wrong port.`
  ],
  analogy: `At the reception desk a guest writes the arrival time on a slip, in whatever handwriting. One person types it into the system properly. Nobody else in the hotel ever reads the slip.`,
  wrongCode: `const port: number = process.env.PORT;
console.log("listening on", port);`,
  compilerError: `index.ts(1,7): error TS2322: Type 'string | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.`,
  code: `type LogLevel = "quiet" | "normal" | "chatty";

interface Settings {
  readonly port: number;
  readonly logLevel: LogLevel;
}

function toPort(text: string): number {
  const port = Number(text);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error(\`PORT is not a port: "\${text}"\`);
  return port;
}

function toLogLevel(text: string): LogLevel {
  if (text === "quiet" || text === "normal" || text === "chatty") return text;
  throw new Error(\`LOG_LEVEL is unknown: "\${text}"\`);
}

function readSettings(env: NodeJS.ProcessEnv): Settings {
  return { port: toPort(env.PORT ?? "4100"), logLevel: toLogLevel(env.LOG_LEVEL ?? "normal") };
}

console.log(readSettings({ LOG_LEVEL: "chatty" }));
try {
  readSettings({ PORT: "eighty" });
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
  compilerResult: `No errors.`,
  output: `{ port: 4100, logLevel: 'chatty' }
PORT is not a port: "eighty"`,
  note: `Stop at start-up when a setting is wrong. A service that refuses to start is noticed within a minute, a service with a NaN port keeps someone busy all afternoon.`,
  mistakes: [
    `Writing process.env.PORT as string. The assertion hides the missing case that the type was pointing at.`,
    `Augmenting ProcessEnv so that a variable is declared as a required string. That is a promise about somebody else's machine.`
  ],
  edgeCases: [
    `To report every bad setting at once from a table of readers, see the project of the Mapped Types lesson.`
  ],
  subsections: [
    {
      heading: `2.1 Environment values are always text`,
      level: `beginner`,
      paragraphs: [
        `There are no numbers or booleans in an environment. On the way in, "false" is a non-empty string and therefore truthy. Number("") is 0, so an empty variable quietly becomes port zero. On the way out it is no better: assign something to process.env and Node converts it to a string, including undefined, which turns into the nine letters "undefined".`,
        `The type does not protect you from the last one, as undefined is a permitted value of each entry. Use delete to remove a variable.`,
        `For switches, decide which spellings you accept and reject the rest.`
      ],
      analogy: `A shouted "no" over a bad phone line is still a sound. If the only question is whether you heard something, the answer comes out as yes.`,
      wrongCode: `process.env.SHOW_CLOCK = "false";
process.env.HALL_NAME = undefined;

console.log("clock:", Boolean(process.env.SHOW_CLOCK));
console.log("hall:", process.env.HALL_NAME ?? "main dome");`,
      compilerError: `No compiler error. At runtime:
clock: true
hall: undefined`,
      code: `function toSwitch(name: string, text: string | undefined, fallback: boolean): boolean {
  if (text === undefined || text === "") return fallback;
  if (text === "on" || text === "true") return true;
  if (text === "off" || text === "false") return false;
  throw new Error(\`\${name} must be on or off, got "\${text}"\`);
}

process.env.SHOW_CLOCK = "false";
delete process.env.HALL_NAME;

console.log("clock:", toSwitch("SHOW_CLOCK", process.env.SHOW_CLOCK, true));
console.log("fog machine:", toSwitch("FOG", "", false));
console.log("hall:", process.env.HALL_NAME ?? "main dome");`,
      compilerResult: `No errors.`,
      output: `clock: false
fog machine: false
hall: main dome`,
      note: `Decide what an empty string means. In container setups an unset variable often arrives as an empty one.`
    },
    {
      heading: `2.2 Handing settings to the modules that need them`,
      level: `intermediate`,
      paragraphs: [
        `Once the object exists, pass it on. A module that imports a global settings object is tied to the environment of the process, and you cannot run two differently configured copies in one test. A function that takes the two values it needs can be called from anywhere.`,
        `Ask for the narrow slice. Pick from the full type, and the signature documents which settings a part of the program depends on.`,
        `For development, node --env-file=.env dist/main.js (Node 20.6 or newer) loads a file into process.env before your code starts. Keep that file out of version control. Secrets belong in the environment of the machine or in a secret store, and never in a log line that prints the settings object.`
      ],
      analogy: `The lighting technician gets a cue sheet with the lamps on it. Handing out the whole festival folder, budget included, helps nobody and leaks things.`,
      wrongCode: `interface Settings {
  readonly dataDir: string;
  readonly fadeSeconds: number;
}

function planFade(settings: Pick<Settings, "fadeSeconds">): string {
  return \`\${settings.fadeSeconds}s fade, saved in \${settings.dataDir}\`;
}`,
      compilerError: `index.ts(7,62): error TS2339: Property 'dataDir' does not exist on type 'Pick<Settings, "fadeSeconds">'.`,
      code: `interface Settings {
  readonly dataDir: string;
  readonly fadeSeconds: number;
  readonly language: "en" | "is";
}

const settings: Settings = Object.freeze({ dataDir: "shows", fadeSeconds: 6, language: "is" });

function fadeSteps({ fadeSeconds }: Pick<Settings, "fadeSeconds">, perSecond: number): number {
  return fadeSeconds * perSecond;
}

function greeting({ language }: Pick<Settings, "language">): string {
  return { en: "Good evening", is: "Gott kvöld" }[language];
}

console.log(fadeSteps(settings, 5));
console.log(greeting(settings));
console.log(fadeSteps({ fadeSeconds: 2 }, 5));`,
      compilerResult: `No errors.`,
      output: `30
Gott kvöld
10`,
      note: `Object.freeze is shallow. It is enough for a flat settings object, which is one more reason to keep it flat.`
    }
  ]
};

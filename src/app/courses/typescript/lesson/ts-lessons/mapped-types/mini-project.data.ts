import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Settings from environment variables`,
  description: [
    `Configuration often arrives as text with shouting names: APP_PORT, APP_DEBUG. In the program you want settings.port as a number. This mini-project defines the settings once, as an object of parsers, and derives the rest: the settings type from what each parser returns, and the names of the variables with an as clause.`,
    `The loader collects all problems before it complains, because fixing a deployment one missing variable at a time is miserable. Plain objects stand in for process.env, so you can run the file anywhere.`,
    `Add a retries parser and see how far the change travels. The settings type gains a property, the variable APP_RETRIES appears in the documentation type, and the describe object stops compiling until it has a text.`
  ],
  code: `type Parsers<T> = { [K in keyof T]: (text: string) => T[K] };

type VariableName<Key> = \`APP_\${Uppercase<string & Key>}\`;

type Documentation<T> = { [K in keyof T as VariableName<K>]: string };

function toNumber(text: string): number {
  const value = Number(text);
  if (Number.isNaN(value)) {
    throw new Error(\`"\${text}" is not a number\`);
  }
  return value;
}

function loadSettings<T extends object>(
  parsers: Parsers<T>,
  source: Record<string, string | undefined>,
): Readonly<T> {
  const problems: string[] = [];
  const entries: [string, unknown][] = [];
  for (const key of Object.keys(parsers) as (string & keyof T)[]) {
    const name = \`APP_\${key.toUpperCase()}\`;
    const text = source[name];
    if (text === undefined) {
      problems.push(\`\${name} is missing\`);
      continue;
    }
    try {
      entries.push([key, parsers[key](text)]);
    } catch (error) {
      problems.push(\`\${name}: \${error instanceof Error ? error.message : "invalid"}\`);
    }
  }
  if (problems.length > 0) {
    throw new Error(problems.join("; "));
  }
  return Object.fromEntries(entries) as T;
}

const parsers = {
  port: toNumber,
  debug: (text: string) => text === "yes",
  region: (text: string) => text.toLowerCase(),
};

type Settings = { [K in keyof typeof parsers]: ReturnType<(typeof parsers)[K]> };

const describe: Documentation<Settings> = {
  APP_PORT: "TCP port of the web server",
  APP_DEBUG: "yes to log every request",
  APP_REGION: "data centre, for example eu-north",
};

const settings = loadSettings<Settings>(parsers, { APP_PORT: "8080", APP_DEBUG: "no", APP_REGION: "EU-North" });
console.log(settings.port + 1, settings.debug, settings.region);

try {
  loadSettings<Settings>(parsers, { APP_PORT: "eighty", APP_REGION: "EU-North" });
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}

for (const [name, text] of Object.entries(describe)) {
  console.log(\`\${name.padEnd(10)} \${text}\`);
}`,
  compilerResult: `No errors.`,
  output: `8081 false eu-north
APP_PORT: "eighty" is not a number; APP_DEBUG is missing
APP_PORT   TCP port of the web server
APP_DEBUG  yes to log every request
APP_REGION data centre, for example eu-north`
};

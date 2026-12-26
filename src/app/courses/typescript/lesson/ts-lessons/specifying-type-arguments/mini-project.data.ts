import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A typed request client for an observatory`,
  description: [
    `The observatory's control room talks to several services: one delivers star data, one the weather, one takes commands for the telescope. The project builds a small client for them. It shows all the techniques of the lesson side by side, so you can compare how much each asks of the caller.`,
    `defineApi takes one type argument, the map of routes, and then infers everything else. Decoders carry their types in functions, so the calls need no brackets. An instantiation expression gives a name to a cache with fixed types. And in one place a type argument widens a state that begins with null.`,
    `Change the route name in one of the calls and look at the error. Then remove the type argument from createSignal and watch where the consequences show up.`
  ],
  code: `interface Routes {
  "/star": { params: { name: string }; reply: { name: string; parsecs: number } };
  "/weather": { params: { hour: number }; reply: { clouds: number } };
}

type Decoders<Api extends { [Path in keyof Api]: { reply: unknown } }> = {
  [Path in keyof Api]: (raw: unknown) => Api[Path]["reply"];
};

function numberField(raw: unknown, field: string): number {
  if (typeof raw === "object" && raw !== null && field in raw) {
    const value: unknown = Reflect.get(raw, field);
    if (typeof value === "number") return value;
  }
  throw new Error(\`reply has no number "\${field}"\`);
}

function defineApi<Api extends { [Path in keyof Api]: { params: object; reply: unknown } }>() {
  return (transport: (path: keyof Api, params: object) => Promise<string>, decoders: Decoders<Api>) => ({
    async get<Path extends keyof Api>(path: Path, params: Api[Path]["params"]): Promise<Api[Path]["reply"]> {
      const raw: unknown = JSON.parse(await transport(path, params));
      return decoders[path](raw);
    },
  });
}

function createCacheOf<Key, Value>(): Map<Key, Value> {
  return new Map();
}
const createStarCache = createCacheOf<string, Routes["/star"]["reply"]>;

function createSignal<Value>(initial: Value) {
  let value = initial;
  return {
    get: (): Value => value,
    set: (next: Value): void => {
      value = next;
    },
  };
}

const answers: Record<keyof Routes, string> = {
  "/star": '{"name":"Vega","parsecs":7.7}',
  "/weather": '{"cloudiness":0.4}',
};

const client = defineApi<Routes>()(async (path) => answers[path], {
  "/star": (raw) => ({ name: "Vega", parsecs: numberField(raw, "parsecs") }),
  "/weather": (raw) => ({ clouds: numberField(raw, "clouds") }),
});

const cache = createStarCache();
const problem = createSignal<string | null>(null);

async function lightYears(name: string): Promise<number> {
  const star = cache.get(name) ?? (await client.get("/star", { name }));
  cache.set(name, star);
  return Math.round(star.parsecs * 3.26 * 10) / 10;
}

console.log(await lightYears("Vega"), "light years, cached stars:", cache.size);

try {
  const weather = await client.get("/weather", { hour: 23 });
  console.log(\`\${weather.clouds * 100}% clouds\`);
} catch (error) {
  problem.set(error instanceof Error ? error.message : "unknown problem");
}
console.log("problem:", problem.get()?.toUpperCase() ?? "none");`,
  compilerResult: `No errors.`,
  output: `25.1 light years, cached stars: 1
problem: REPLY HAS NO NUMBER "CLOUDS"`
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Typed events, routes and generated keys`,
  level: `advanced`,
  paragraphs: [
    `Now the pieces come together. An event system maps names to payloads, and the names often contain something variable: lap 3, lap 4, a flag for sector north. An interface can express that, because index signatures accept template patterns since TypeScript 4.4. Fixed names and patterns live side by side in one table.`,
    `An indexed access with a concrete name finds the matching entry. Race["lap:3"] is looked up like a property, fails to find one with that exact name, and lands on the pattern. In a generic function the name argument therefore decides which payload is allowed, for names you have never listed.`
  ],
  analogy: `A mail room has one pigeonhole labelled "Director" and one labelled "Room 1xx". A letter for room 117 goes into the second without anybody having made a label for 117.`,
  wrongCode: `interface RaceEvents {
  finish: { winner: string };
  [lap: \`lap:\${number}\`]: { millis: number };
}

function publish<Name extends keyof RaceEvents>(name: Name, payload: RaceEvents[Name]): void {
  console.log(name, payload);
}

publish("lap:3", { winner: "boat 4" });
publish("lap:last", { millis: 81200 });`,
  compilerError: `index.ts(10,20): error TS2345: Argument of type '{ winner: string; }' is not assignable to parameter of type '{ millis: number; }'.
  Object literal may only specify known properties, and 'winner' does not exist in type '{ millis: number; }'.
index.ts(11,9): error TS2345: Argument of type '"lap:last"' is not assignable to parameter of type 'keyof RaceEvents'.`,
  code: `interface RaceEvents {
  finish: { winner: string };
  [lap: \`lap:\${number}\`]: { millis: number };
  [flag: \`flag:\${string}\`]: { colour: "yellow" | "red" };
}

const log: string[] = [];

function publish<Name extends keyof RaceEvents>(name: Name, payload: RaceEvents[Name]): void {
  log.push(\`\${name} \${JSON.stringify(payload)}\`);
}

publish("lap:3", { millis: 81200 });
publish("flag:north bend", { colour: "yellow" });
publish("finish", { winner: "boat 4" });
console.log(log.join("\\n"));`,
  compilerResult: `No errors.`,
  output: `lap:3 {"millis":81200}
flag:north bend {"colour":"yellow"}
finish {"winner":"boat 4"}`,
  note: `Keep the prefixes distinct. If a name matches two patterns, the payload has to satisfy both, and that is seldom what you meant.`,
  mistakes: [
    `Handling a pattern as if it proved existence. RaceEvents["lap:900"] has a payload type even though the race has twelve laps.`,
    `Creating one giant union of all events with all ids. A pattern in the table does the same job without the cross product.`
  ],
  edgeCases: [
    `Pattern keys belong to the type only. At runtime the object is an ordinary object or Map with string keys, and lookups cost what they always cost.`
  ],
  subsections: [
    {
      heading: `5.1 A path checked against the route table`,
      level: `advanced`,
      paragraphs: [
        `The infer lesson reads parameter names out of a route. The opposite is useful as well: given the table of routes, which finished paths are links that lead somewhere? Replace each parameter in the route with a string hole and you have the pattern of all valid paths.`,
        `The conditional type below does this one parameter at a time. It distributes over the union of routes, so the table with three entries turns into two patterns and one literal. A link to a page you removed becomes a compile error in every file that still contains it.`
      ],
      analogy: `A street map shows which roads exist. It cannot tell you who lives at number 14, but it can tell you that there is no Mill Lane in this town.`,
      wrongCode: `const routes = ["/trails", "/trails/:trail", "/trails/:trail/huts/:hut"] as const;

type PathFor<Route> =
  Route extends \`\${infer Before}:\${string}/\${infer After}\` ? \`\${Before}\${string}/\${PathFor<After>}\` :
  Route extends \`\${infer Before}:\${string}\` ? \`\${Before}\${string}\` :
  Route;
type AppPath = PathFor<(typeof routes)[number]>;

const link: AppPath = "/trials/ridge-walk";`,
      compilerError: `index.ts(9,7): error TS2322: Type '"/trials/ridge-walk"' is not assignable to type 'AppPath'.`,
      code: `const routes = ["/trails", "/trails/:trail", "/trails/:trail/huts/:hut"] as const;

type PathFor<Route> =
  Route extends \`\${infer Before}:\${string}/\${infer After}\` ? \`\${Before}\${string}/\${PathFor<After>}\` :
  Route extends \`\${infer Before}:\${string}\` ? \`\${Before}\${string}\` :
  Route;
type AppPath = PathFor<(typeof routes)[number]>;

function routeOf(path: AppPath): string {
  const steps = path.split("/");
  const match = routes.find((route) => {
    const parts = route.split("/");
    return parts.length === steps.length && parts.every((part, i) => part.startsWith(":") || part === steps[i]);
  });
  return match ?? "not found";
}

console.log(routeOf("/trails/ridge-walk"));
console.log(routeOf("/trails/ridge-walk/huts/upper"));
console.log(routeOf("/trails/ridge-walk/photos"));`,
      compilerResult: `No errors.`,
      output: `/trails/:trail
/trails/:trail/huts/:hut
not found`,
      note: `The last call compiles although no route matches. A string hole also swallows slashes, so "ridge-walk/photos" counts as one trail name. The type catches wrong words at the start, the router still has the final say.`
    },
    {
      heading: `5.2 Object keys put together from two lists`,
      level: `advanced`,
      paragraphs: [
        `A mapped type may loop over a template type. Two short unions give you the full set of column names for a flat table row, and forgetting one of them is an error. The nested form is nicer to work with in code, the flat form is what a spreadsheet or a database view wants.`,
        `If the nested type exists already, derive the flat keys from it. The value type is then found by cutting the key at the separator again and looking up both halves. Choose a separator that appears in none of the names, otherwise the first cut goes through the middle of a name.`
      ],
      analogy: `A cinema stores seats as row and number, but the ticket says "F12". Both forms carry the same facts, and the usher translates without thinking.`,
      wrongCode: `type Season = "spring" | "autumn";
type Limit = "low" | "high";
type WaterLevels = { [Key in \`\${Season}_\${Limit}\`]: number };

const river: WaterLevels = { spring_low: 0.8, spring_high: 2.1, autumn_low: 0.6 };`,
      compilerError: `index.ts(5,7): error TS2741: Property 'autumn_high' is missing in type '{ spring_low: number; spring_high: number; autumn_low: number; }' but required in type 'WaterLevels'.`,
      code: `interface WaterReport {
  spring: { low: number; high: number };
  autumn: { low: number; note: string };
}

type FlatKey<T> = { [Outer in keyof T & string]: \`\${Outer}_\${keyof T[Outer] & string}\` }[keyof T & string];
type Flat<T> = {
  [Key in FlatKey<T>]: Key extends \`\${infer Outer extends keyof T & string}_\${infer Inner}\`
    ? Inner extends keyof T[Outer] ? T[Outer][Inner] : never
    : never;
};

const row: Flat<WaterReport> = {
  spring_low: 0.8,
  spring_high: 2.1,
  autumn_low: 0.6,
  autumn_note: "gauge replaced",
};

const range = row.spring_high - row.spring_low;
console.log(Object.keys(row).join(", "));
console.log(range.toFixed(1), row.autumn_note.toUpperCase());`,
      compilerResult: `No errors. autumn_note is a string and the other three are numbers, found by looking up both halves of the key.`,
      output: `spring_low, spring_high, autumn_low, autumn_note
1.3 GAUGE REPLACED`,
      note: `Handler names such as onPlay need a case change as well. The Capitalize lesson covers that combination.`
    }
  ]
};

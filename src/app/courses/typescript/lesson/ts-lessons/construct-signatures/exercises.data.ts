import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Create and collect`,
    task: `Write fill(Item, names) that takes a class with one string parameter and a list of names, and returns an array of instances. Use it with two different classes.`,
    hint: `One type parameter T for the instance is enough: Item: new (name: string) => T.`,
    solution: `function fill<T>(Item: new (name: string) => T, names: string[]): T[] {
  return names.map((name) => new Item(name));
}

class Planter {
  waterings = 0;
  constructor(readonly herb: string) {}
}
class Shelf {
  constructor(readonly topic: string) {}
}

const planters = fill(Planter, ["basil", "mint"]);
planters[1].waterings += 2;
console.log(planters.map(({ herb, waterings }) => \`\${herb}:\${waterings}\`));
console.log(fill(Shelf, ["maps"]).map((shelf) => shelf.topic));`,
    expectedOutput: `[ 'basil:0', 'mint:2' ]
[ 'maps' ]`
  },
  {
    title: `A registry with versions`,
    task: `Define a constructor interface for migrations: no parameters, a static version number, and instances with run(). Write migrate(classes, current) that runs all migrations newer than the current version in ascending order.`,
    hint: `Static members go into the interface next to new. Sort a copy by the static version.`,
    solution: `interface MigrationConstructor {
  new (): { run(): string };
  readonly version: number;
}

class AddEmail {
  static readonly version = 2;
  run(): string { return "column email added"; }
}
class SplitName {
  static readonly version = 3;
  run(): string { return "name split in two"; }
}
class CreateTable {
  static readonly version = 1;
  run(): string { return "table created"; }
}

function migrate(classes: MigrationConstructor[], current: number): string[] {
  return [...classes]
    .sort((a, b) => a.version - b.version)
    .filter((Migration) => Migration.version > current)
    .map((Migration) => \`v\${Migration.version}: \${new Migration().run()}\`);
}

console.log(migrate([SplitName, CreateTable, AddEmail], 1));`,
    expectedOutput: `[ 'v2: column email added', 'v3: name split in two' ]`
  },
  {
    title: `Catch only certain errors`,
    task: `Write attempt(Kind, action) that runs the action and returns its result, or the error if it is an instance of the given error class. Other errors must be thrown again. The result type should contain the class you passed.`,
    hint: `Infer E from new (...args: never[]) => E, or the abstract version. After instanceof the error is narrowed.`,
    solution: `class ParseError extends Error {
  constructor(readonly line: number) {
    super(\`cannot read line \${line}\`);
  }
}

function attempt<R, E extends Error>(
  Kind: abstract new (...args: never[]) => E,
  action: () => R,
): R | E {
  try {
    return action();
  } catch (error) {
    if (error instanceof Kind) return error;
    throw error;
  }
}

const failed = attempt(ParseError, (): number => {
  throw new ParseError(12);
});
console.log(failed instanceof ParseError ? \`stopped at line \${failed.line}\` : failed);
console.log(attempt(ParseError, () => 42));`,
    expectedOutput: `stopped at line 12
42`
  },
  {
    title: `Singletons per class`,
    task: `Create a function single(Kind) that returns the same instance for the same class on each call and creates it on the first one. The return type must be exact.`,
    hint: `Use a Map with the class as the key. The entry needs one assertion when you read it.`,
    solution: `const instances = new Map<new () => object, object>();

function single<T extends object>(Kind: new () => T): T {
  const existing = instances.get(Kind);
  if (existing !== undefined) return existing as T;
  const created = new Kind();
  instances.set(Kind, created);
  return created;
}

class Scoreboard {
  points = 0;
}
class Jukebox {
  readonly queue: string[] = [];
}

single(Scoreboard).points += 15;
single(Scoreboard).points += 5;
single(Jukebox).queue.push("Blue Harbour");
console.log(single(Scoreboard).points, single(Jukebox).queue);`,
    expectedOutput: `20 [ 'Blue Harbour' ]`
  }
];

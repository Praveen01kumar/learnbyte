import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Limits, inheritance and life without them`,
  level: `advanced`,
  paragraphs: [
    `Parameter decorators are frozen in time. The standard proposal for classes does not contain them, a separate proposal exists in the standards committee, and TypeScript's standard mode reports TS1206 for each of them. Angular 16 and NestJS keep using the legacy flag, so your knowledge stays useful there. For a new library of your own, think twice before you build an API on them.`,
    `A second limit is type checking. The decorator does not know the type of the parameter it sits on. A wrong token or converter compiles and fails at runtime. Frameworks therefore check at startup, not at the first request, so that a mistake is noticed on deployment. You should do the same: run through all notes once and complain early.`
  ],
  analogy: `A fuse box has labels written by the previous owner. You can trust them blindly, or you switch each fuse once on the day you move in. The second way costs ten minutes and one surprise less at night.`,
  code: `const needs = new Map<Function, string[]>();

function Needs(token: string) {
  return (target: Function, _key: undefined, index: number): void => {
    const list = needs.get(target) ?? [];
    list[index] = token;
    needs.set(target, list);
  };
}

class TicketPrinter {
  constructor(@Needs("paper") readonly paper: string, readonly copies: number) {}
}

class SeatMap {
  constructor(@Needs("hall") readonly hall: string, @Needs("projector") readonly projector: string) {}
}

function selfCheck(classes: Function[], provided: Set<string>): string[] {
  return classes.flatMap((type) =>
    Array.from({ length: type.length }, (_, index) => needs.get(type)?.[index]).flatMap((token, index) => {
      if (token === undefined) {
        return [\`\${type.name}: parameter \${index} has no @Needs\`];
      }
      return provided.has(token) ? [] : [\`\${type.name}: nobody provides "\${token}"\`];
    }),
  );
}

console.log(selfCheck([TicketPrinter, SeatMap], new Set(["paper", "hall"])).join("\\n"));`,
  compilerResult: `No errors.`,
  output: `TicketPrinter: parameter 1 has no @Needs
SeatMap: nobody provides "projector"`,
  note: `Both problems compile without a word. A check like this at program start, or in a unit test, turns them into a readable list.`,
  mistakes: [
    `Starting a new library on parameter decorators without checking that its users can turn on the legacy flag.`,
    `Trusting that token and parameter type agree, because "it compiled".`
  ],
  edgeCases: [
    `type.length of a class is the number of its constructor parameters before the first default value, the same rule as for functions.`
  ],
  subsections: [
    {
      heading: `5.1 Notes and inherited constructors`,
      level: `advanced`,
      paragraphs: [
        `A subclass without its own constructor uses the one of its parent. Its notes, however, are stored under the parent. An injector that only looks at the subclass finds nothing and calls new without arguments. All fields are then undefined, and the error appears somewhere else.`,
        `The solution is to walk up the chain until you find notes, but only as long as the classes in between have no constructor of their own. The simple version below stops at the first class that has an entry.`
      ],
      analogy: `The son runs the inn under the old recipes. Guests who ask for the recipe book will not find one with his name. It is in the drawer with his mother's name on it.`,
      code: `const tokensOf = new Map<object, string[]>();

function Wants(token: string) {
  return (target: object, _key: string | undefined, index: number): void => {
    const list = tokensOf.get(target) ?? [];
    list[index] = token;
    tokensOf.set(target, list);
  };
}

function findTokens(type: Function): string[] {
  let current: object | null = type;
  while (current !== null) {
    const found = tokensOf.get(current);
    if (found !== undefined) {
      return found;
    }
    current = Object.getPrototypeOf(current);
  }
  return [];
}

class Inn {
  constructor(@Wants("cook") readonly cook: string) {}
}
class SeasideInn extends Inn {
  view = "sea";
}

console.log("own notes:", tokensOf.get(SeasideInn));
console.log("found by walking up:", findTokens(SeasideInn));`,
      compilerResult: `No errors.`,
      output: `own notes: undefined
found by walking up: [ 'cook' ]`,
      note: `If the subclass gets a constructor with parameters, decorate them all again. Notes are never merged between parent and child.`
    },
    {
      heading: `5.2 The same goal without the flag`,
      level: `advanced`,
      paragraphs: [
        `In a project with standard decorators you can write the list of tokens next to the constructor instead of inside it. A static property with a tuple is enough, and here TypeScript can do something the decorators cannot: compare the tokens with the constructor parameters.`,
        `The type Tokens turns the parameter list into a list of tokens for the same types. The function create accepts a class only if both match. No decorator, no flag, no metadata, and a wrong order is a compile error.`
      ],
      analogy: `Instead of a sticker on each chair you hang a seating plan beside the door. You lose the charm of the stickers, and one look at the plan is enough to see that somebody is missing.`,
      wrongCode: `class Key<T> {
  declare readonly valueType: T;
  constructor(readonly label: string, readonly create: () => T) {}
}
type Keys<Params extends unknown[]> = { [Index in keyof Params]: Key<Params[Index]> };

function wire<Params extends unknown[], T>(
  type: new (...args: Params) => T,
  ...keys: Keys<Params>
): T {
  return Reflect.construct(type, keys.map((key) => key.create()));
}

const DEPTH = new Key("depth", () => 30);
const NAME = new Key("name", () => "Nautilus");

class DivingBell {
  constructor(readonly name: string, readonly depth: number) {}
}

wire(DivingBell, DEPTH, NAME);`,
      compilerError: `index.ts(21,18): error TS2345: Argument of type 'Key<number>' is not assignable to parameter of type 'Key<string>'.
  Type 'number' is not assignable to type 'string'.`,
      code: `class Key<T> {
  declare readonly valueType: T;
  constructor(readonly label: string, readonly create: () => T) {}
}
type Keys<Params extends unknown[]> = { [Index in keyof Params]: Key<Params[Index]> };

function wire<Params extends unknown[], T>(
  type: new (...args: Params) => T,
  ...keys: Keys<Params>
): T {
  return Reflect.construct(type, keys.map((key) => key.create()));
}

const DEPTH = new Key("depth", () => 30);
const NAME = new Key("name", () => "Nautilus");

class DivingBell {
  constructor(readonly name: string, readonly depth: number) {}
}

const bell = wire(DivingBell, NAME, DEPTH);
console.log(\`\${bell.name} dives to \${bell.depth} m\`);`,
      compilerResult: `No errors.`,
      output: `Nautilus dives to 30 m`,
      note: `Angular went in a similar direction with its inject() function, which works in Angular 16 without any parameter decorator.`
    }
  ]
};

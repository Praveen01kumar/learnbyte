import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Strict mode and the flags around it`,
  level: `intermediate`,
  paragraphs: [
    `The strict option is not a single check. It is a switch that turns on a family of flags at once: noImplicitAny, strictNullChecks, strictFunctionTypes, strictBindCallApply, strictPropertyInitialization, noImplicitThis, useUnknownInCatchVariables and alwaysStrict. Each one closes a specific hole in TypeScript's default, deliberately permissive, behaviour. You can still override a single member of the family, for instance "strict": true together with "strictNullChecks": false, and the explicit setting wins.`,
    `Internally these flags change decisions inside the checker, not syntax. With strictNullChecks off, null and undefined belong to every type, so the checker never asks whether a value might be missing. With noImplicitAny off, a parameter without an annotation silently becomes any and drops out of checking. Switching the flags on does not add new syntax to learn; it removes the places where the compiler used to say yes without being sure.`,
    `Start every new project with strict on. For an existing JavaScript or loosely typed codebase, adopt it in steps: turn strict on and count the errors with npx tsc --noEmit, then disable the two or three flags that explode into hundreds of errors (usually noImplicitAny and strictNullChecks), fix the rest, and re-enable the flags one at a time, file by file if necessary. The configuration below shows the middle stage of such a migration, and the snippet under it compiles because that one flag is relaxed.`
  ],
  analogy: `A newly built house passes a series of inspections: electrics, plumbing, fire doors. Each inspection is a separate certificate. Asking for "full certification" means asking for all of them, and when an old building cannot pass the fire doors yet, you can record that exception and still hold the others.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "strict": true,
    "noImplicitAny": false
  }
}`,
  wrongCode: `function hottest(readings: number[]): number {
  return readings.find((value) => value > 30);
}`,
  compilerError: `index.ts(2,3): error TS2322: Type 'number | undefined' is not assignable to type 'number'.`,
  code: `function legacyAverage(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function hottest(readings: number[]): number | undefined {
  return readings.find((value) => value > 30);
}

console.log(legacyAverage([20, 30]), hottest([25, 31.5]));`,
  compilerResult: `No errors.`,
  output: `25 31.5`,
  note: `legacyAverage has an untyped parameter and still compiles, but only because the config above relaxes noImplicitAny. With plain "strict": true it is error TS7006, which is the next flag to switch back on.`,
  mistakes: [
    `Turning strict off to make errors go away instead of reading them. The errors are the feature.`,
    `Silencing a strict error with as any or a non-null assertion without checking, which moves the bug from compile time to run time.`,
    `Flipping every flag back on in one commit on a large codebase and giving up halfway. Move in steps, one flag per pull request.`,
    `Upgrading TypeScript and being surprised by new errors. The strict family can gain members between versions, which is another reason to pin the compiler.`
  ],
  edgeCases: [
    `Because strict is a bundle, it can grow. A compiler upgrade may add a new member to the family and report new errors in code that passed yesterday. TypeScript 5.6, for example, added strictBuiltinIteratorReturn to the bundle.`,
    `strict does not include noUncheckedIndexedAccess, exactOptionalPropertyTypes, noImplicitReturns, noUnusedLocals or noImplicitOverride. They have to be switched on one by one, as subsection 5.4 shows.`,
    `Strictness flags cost almost no build time. They change what the checker decides, not how much work it does.`
  ],
  subsections: [
    {
      heading: `5.1 noImplicitAny and strictNullChecks`,
      level: `beginner`,
      paragraphs: [
        `noImplicitAny stops the compiler from quietly giving up. When it cannot work out a type for a parameter and you wrote nothing, it used to assume any, a type that turns checking off for everything it touches. With the flag on, you get error TS7006 and have to say what you meant. A value that is any can be passed anywhere and have anything called on it, so one forgotten annotation can undo the safety of a whole call chain.`,
        `strictNullChecks makes null and undefined their own types instead of members of every type. The effect is that a function that may return nothing says so in its type, and you have to deal with the empty case before using the result. This single flag removes the most common run-time crash in JavaScript, reading a property of undefined. Methods like Array.prototype.find, Map.prototype.get and String.prototype.match all return a possibly empty result, and the compiler now knows it.`
      ],
      analogy: `Imagine a forms clerk who is told "if any box is blank, send the form back". That is noImplicitAny: no unlabelled type survives. Then the clerk also reminds you that "no phone number" is not the same as a phone number of zero. That is strictNullChecks: missing and present values are never mistaken for each other.`,
      wrongCode: `function toFahrenheit(celsius) {
  return celsius * 1.8 + 32;
}

const readings = [18.5, 22.1, 19.9];
const firstWarm = readings.find((value) => value > 20).toFixed(1);
console.log(toFahrenheit(21), firstWarm);`,
      compilerError: `index.ts(1,23): error TS7006: Parameter 'celsius' implicitly has an 'any' type.
index.ts(6,19): error TS2532: Object is possibly 'undefined'.`,
      code: `function toFahrenheit(celsius: number): number {
  return celsius * 1.8 + 32;
}

const readings = [18.5, 22.1, 19.9];
const firstWarm = readings.find((value) => value > 20);
console.log(toFahrenheit(25), firstWarm === undefined ? "none" : firstWarm.toFixed(1));`,
      compilerResult: `No errors.`,
      output: `77 22.1`,
      note: `The messages differ by shape. A plain variable gets TS18048 ("'x' is possibly 'undefined'"), while a longer expression such as a call chain gets TS2532 ("Object is possibly 'undefined'"). Same idea, two codes to search for.`
    },
    {
      heading: `5.2 Classes and this: strictPropertyInitialization and noImplicitThis`,
      level: `intermediate`,
      paragraphs: [
        `strictPropertyInitialization looks at classes. If you declare a field of type string and no initializer or constructor assignment guarantees it holds a string, the compiler reports TS2564. Without that check, an instance can be created in a half-built state and the first method that reads the field gets undefined. The fix is to assign the field in the constructor or give it a default, and in rare cases of framework injection, a definite assignment assertion (a ! after the name) promises the compiler that something else will set it.`,
        `noImplicitThis handles the other classic JavaScript confusion. In a plain function, the value of this depends on how it is called, and the checker gives it type any when you say nothing. With the flag on, using this in such a function gives TS2683, and you fix it by declaring a fake first parameter named this, whose only job is to describe what the caller must provide. That parameter is erased in the output, so it costs nothing at run time.`
      ],
      analogy: `A new employee's desk gets assigned before their first day. If the desk, laptop and badge are not all ready, the company does not let them start. That is strictPropertyInitialization. And "this" is like "my manager": it only means something if you say which department you are talking about.`,
      wrongCode: `class StationLog {
  stationId: string;
  readings: number[] = [];
}

function describeLimit() {
  return "limit " + this.limit;
}`,
      compilerError: `index.ts(2,3): error TS2564: Property 'stationId' has no initializer and is not definitely assigned in the constructor.
index.ts(7,21): error TS2683: 'this' implicitly has type 'any' because it does not have a type annotation.`,
      code: `class StationLog {
  stationId: string;
  readings: number[] = [];

  constructor(stationId: string) {
    this.stationId = stationId;
  }

  add(celsius: number): void {
    this.readings.push(celsius);
  }
}

function describeLimit(this: { limit: number }): string {
  return "limit " + this.limit;
}

const stationLog = new StationLog("HP-01");
stationLog.add(21.5);
console.log(stationLog.stationId, stationLog.readings.length, describeLimit.call({ limit: 30 }));`,
      compilerResult: `No errors.`,
      output: `HP-01 1 limit 30`,
      note: `The this parameter is written in the parameter list but never passed by the caller, and it vanishes from the emitted JavaScript. Arrow functions do not need it, because they take this from the code around them.`
    },
    {
      heading: `5.3 strictFunctionTypes, strictBindCallApply, useUnknownInCatchVariables and alwaysStrict`,
      level: `intermediate`,
      paragraphs: [
        `strictFunctionTypes makes function parameters contravariant when you compare two function types. In plain words: a function that insists on receiving a roof sensor cannot stand in for a function type that promises to accept any sensor, because somebody will call it with a ground sensor. The diagram below shows the real error. The rule applies to function-typed properties and variables, and not to methods written in method syntax, which stay bivariant on purpose so that common patterns keep compiling.`,
        `strictBindCallApply gives bind, call and apply real signatures. Without it these methods accept anything and return any, so passing a number to a function that wants a string goes unnoticed until run time. With it, parseLimit.call(undefined, 30) is checked as if you had called parseLimit(30) directly. useUnknownInCatchVariables, which arrived in TypeScript 4.4, types the variable in a catch clause as unknown instead of any, because JavaScript lets you throw anything: a string, a number, an object. You narrow it, for example with instanceof Error, before reading its fields. This is one place where unknown shows up in this course before its own lesson, and any-unknown-never-void explains it fully.`,
        `alwaysStrict is the odd one out. It does not check types. It parses every file in JavaScript's strict mode and writes "use strict" at the top of each output file. ES modules are always strict anyway, so you see its effect mainly in CommonJS output.`
      ],
      analogy: `Suppose a courier firm promises to deliver to any address in the city. A courier who only knows the north side cannot take over that promise, even if most parcels go north. The promise is about the worst case, not the typical one.`,
      diagram: `interface Sensor { id: string }
interface RoofSensor extends Sensor { heightM: number }
type Handler = (sensor: Sensor) => string;
const roofHandler: Handler = (sensor: RoofSensor) => "roof " + sensor.heightM;

index.ts(4,7): error TS2322: Type '(sensor: RoofSensor) => string' is not assignable to type 'Handler'.
  Types of parameters 'sensor' and 'sensor' are incompatible.
    Property 'heightM' is missing in type 'Sensor' but required in type 'RoofSensor'.`,
      wrongCode: `function parseLimit(text: string): number {
  const limit = Number(text);
  if (Number.isNaN(limit)) {
    throw new Error("not a number: " + text);
  }
  return limit;
}

try {
  parseLimit("hot");
} catch (error) {
  console.log(error.message);
}
console.log(parseLimit.call(undefined, 30));`,
      compilerError: `index.ts(12,15): error TS18046: 'error' is of type 'unknown'.
index.ts(14,40): error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.`,
      code: `function parseLimit(text: string): number {
  const limit = Number(text);
  if (Number.isNaN(limit)) {
    throw new Error("not a number: " + text);
  }
  return limit;
}

try {
  parseLimit("hot");
} catch (error) {
  if (error instanceof Error) {
    console.log(error.message);
  }
}
console.log(parseLimit.call(undefined, "30"));`,
      compilerResult: `No errors.`,
      emittedJs: `"use strict";
function parseLimit(text) {
    const limit = Number(text);
    if (Number.isNaN(limit)) {
        throw new Error("not a number: " + text);
    }
    return limit;
}
try {
    parseLimit("hot");
}
catch (error) {
    if (error instanceof Error) {
        console.log(error.message);
    }
}
console.log(parseLimit.call(undefined, "30"));`,
      output: `not a number: hot
30`,
      note: `Notice that the catch variable is unknown here because tsc gives it that type, not because the example reaches for it. If you really cannot narrow, you can annotate it as unknown yourself, and annotating it as any is allowed too but throws the protection away.`
    },
    {
      heading: `5.4 Useful flags that strict does not turn on`,
      level: `advanced`,
      paragraphs: [
        `Several valuable checks live outside the strict bundle, because they would produce too much noise for a default. noUncheckedIndexedAccess makes reading an array element or an index signature property produce T | undefined, which is honest: nothing guarantees index 5 exists. exactOptionalPropertyTypes separates "this property may be absent" from "this property may be present and undefined", so label?: string no longer accepts an explicit undefined unless you write it into the type. noImplicitReturns reports a function that returns a value on some paths and falls off the end on others (error TS7030), and noFallthroughCasesInSwitch reports a case clause that runs into the next one (TS7029).`,
        `noUnusedLocals and noUnusedParameters report TS6133 for names that are declared and never read; an underscore prefix on a parameter name is the agreed way to say "yes, I know". noImplicitOverride requires the override keyword on a method that replaces a base class method, so a rename in the base class cannot silently disconnect the subclass (error TS4114). Each flag has a cost in friction and a benefit in bugs found early, so add them one at a time and keep the ones your team stops arguing about.`
      ],
      analogy: `Cars have mandatory safety features, such as seat belts, and optional packs, such as parking sensors. The optional packs catch real mishaps too, but the manufacturer cannot assume every driver wants the beeping.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitOverride": true
  }
}`,
      wrongCode: `interface AlertConfig {
  limit: number;
  label?: string;
}

class BaseLogger {
  write(text: string): string {
    return "[log] " + text;
  }
}

class WeatherLogger extends BaseLogger {
  write(text: string): string {
    return "[weather] " + text;
  }
}

const config: AlertConfig = { limit: 30, label: undefined };
const readings = [21.5, 33.1];
const first: number = readings[0];

function level(celsius: number, unit: string) {
  if (celsius > 30) {
    return "hot";
  }
}`,
      compilerError: `index.ts(13,3): error TS4114: This member must have an 'override' modifier because it overrides a member in the base class 'BaseLogger'.
index.ts(18,7): error TS2375: Type '{ limit: number; label: undefined; }' is not assignable to type 'AlertConfig' with 'exactOptionalPropertyTypes: true'. Consider adding 'undefined' to the types of the target's properties.
index.ts(20,7): error TS2322: Type 'number | undefined' is not assignable to type 'number'.
index.ts(22,10): error TS7030: Not all code paths return a value.
index.ts(22,33): error TS6133: 'unit' is declared but its value is never read.`,
      code: `interface AlertConfig {
  limit: number;
  label?: string | undefined;
}

class BaseLogger {
  write(text: string): string {
    return "[log] " + text;
  }
}

class WeatherLogger extends BaseLogger {
  override write(text: string): string {
    return "[weather] " + text;
  }
}

const config: AlertConfig = { limit: 30, label: undefined };
const readings = [21.5, 33.1];
const first = readings[0];

function level(celsius: number): string {
  if (celsius > 30) {
    return "hot";
  }
  return "normal";
}

console.log(new WeatherLogger().write(level(first ?? 0)), config.limit);`,
      compilerResult: `No errors.`,
      output: `[weather] normal 30`,
      note: `noUncheckedIndexedAccess does not affect a for...of loop or array methods such as map and filter, only direct indexing. It is the flag people turn on last and miss most after they have it.`
    }
  ]
};

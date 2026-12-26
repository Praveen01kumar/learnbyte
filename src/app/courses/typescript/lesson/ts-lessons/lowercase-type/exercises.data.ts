import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Shout the compass`,
    task: `From the union "north" | "south" | "east" | "west", derive a type with the upper case names and write a function that returns the right one for a lower case direction. Print two results.`,
    hint: `A mapped type { [D in Direction]: Uppercase<D> } makes an exact table and needs no assertion.`,
    solution: `type Direction = "north" | "south" | "east" | "west";

const signs: { [D in Direction]: Uppercase<D> } = {
  north: "NORTH",
  south: "SOUTH",
  east: "EAST",
  west: "WEST",
};

function signFor<D extends Direction>(direction: D): (typeof signs)[D] {
  return signs[direction];
}

console.log(signFor("east"), signFor("south"));`,
    expectedOutput: `EAST SOUTH`
  },
  {
    title: `Strict query parameters`,
    task: `Write addParam(params, name, value) where name must be a lower case string known at compile time. Use a Map and print the resulting query string for two parameters.`,
    hint: `The parameter type is Lowercase<string>. A literal such as "sort" is checked at the call.`,
    solution: `type ParamName = Lowercase<string>;

function addParam(params: Map<ParamName, string>, name: ParamName, value: string) {
  return params.set(name, value);
}

const params = new Map<ParamName, string>();
addParam(params, "sort", "price");
addParam(params, "page", "2");

const query = [...params].map(([name, value]) => \`\${name}=\${encodeURIComponent(value)}\`);
console.log("?" + query.join("&"));`,
    expectedOutput: `?sort=price&page=2`
  },
  {
    title: `Commands in any case`,
    task: `A chat bot knows the commands help, mute and leave. Write run(command) that accepts any casing of these three as a literal and returns the name in lower case with an exact type. Unknown words must not compile.`,
    hint: `Infer T from the argument and give the parameter the type Lowercase<T> extends Command ? T : Command. TypeScript can still infer T from the first branch.`,
    solution: `type Command = "help" | "mute" | "leave";
type Spelling<T extends string> = Lowercase<T> extends Command ? T : Command;

function run<T extends string>(command: Spelling<T>): Lowercase<T> {
  return command.toLowerCase() as Lowercase<T>;
}

const first: "mute" = run("MUTE");
const second: "help" = run("Help");
console.log(first, second);`,
    expectedOutput: `mute help`
  },
  {
    title: `Audit naming styles`,
    task: `Create a type StyleOf<S> that gives "constant" for text without lower case letters, "lower" for text without capitals, and "mixed" otherwise. Write the runtime version and print the style of three names.`,
    hint: `Compare S with Uppercase<S> first, then with Lowercase<S>. Use the same order in the function.`,
    solution: `type StyleOf<S extends string> = S extends Uppercase<S>
  ? "constant"
  : S extends Lowercase<S>
    ? "lower"
    : "mixed";

function styleOf<S extends string>(name: S): StyleOf<S> {
  const style = name === name.toUpperCase() ? "constant" : name === name.toLowerCase() ? "lower" : "mixed";
  return style as StyleOf<S>;
}

const a: "constant" = styleOf("MAX_AGE");
const b: "lower" = styleOf("max-age");
const c: "mixed" = styleOf("maxAge");
console.log(a, b, c);`,
    expectedOutput: `constant lower mixed`
  }
];

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Number, symbol and pattern keys`,
  level: `intermediate`,
  paragraphs: [
    `A signature parameter can be string, number, symbol or, since TypeScript 4.4, a template literal pattern that describes, say, all strings beginning with data-. Other types are refused.`,
    `A number signature describes things that are accessed by position or numeric id. Arrays themselves are typed that way in the standard library. At runtime the key is still turned into a string, so the word number only affects which lookups the checker accepts.`,
    `You can combine several signatures in one type. Since obj[7] and obj["7"] hit the same entry, the value type for numbers has to fit the value type for strings. If it does not, the compiler reports TS2413.`
  ],
  analogy: `Hotel rooms have numbers, and the key board also has hooks marked "sauna" and "garage". Whoever hangs up a room key puts it on a hook, and it has to be a key like all the others.`,
  wrongCode: `interface KeyBoard {
  [room: number]: Date;
  [hook: string]: string;
}`,
  compilerError: `index.ts(2,3): error TS2413: 'number' index type 'Date' is not assignable to 'string' index type 'string'.`,
  code: `interface KeyBoard {
  [room: number]: "in" | "out";
  [hook: string]: string;
}

const board: KeyBoard = { 12: "in", 14: "out", sauna: "with the caretaker" };

const twelve: "in" | "out" = board[12];
console.log(twelve);
console.log(board["14"], "/", board.sauna);
console.log(Object.keys(board).map((key) => typeof key).join(" "));`,
  compilerResult: `No errors.`,
  output: `in
out / with the caretaker
string string string`,
  note: `The last line shows it plainly: all three keys are strings, whatever the type says.`,
  mistakes: [
    `Expecting a number signature to give you length, map or push. It describes a lookup and not an array.`,
    `Using a number signature for sparse ids and then looping with for (let i = 0; ...). Use Object.entries.`
  ],
  edgeCases: [
    `A numeric string literal such as "14" counts as a numeric key for the checker, so board["14"] has the type of the number signature.`
  ],
  subsections: [
    {
      heading: `3.1 Patterns as keys`,
      level: `advanced`,
      paragraphs: [
        `A template literal pattern accepts only keys of a certain form. This is handy for families of names: attributes that begin with data-, CSS variables, events that begin with on. Object literals are checked against the pattern, so a wrong prefix is reported.`,
        `A lookup with a plain string variable does not match the pattern, because the compiler cannot tell what it contains. Check it with a type predicate first.`
      ],
      analogy: `The post room sorts anything addressed to "Room something" by itself. A letter to "Bob" goes back to the desk, because the scheme does not apply to it.`,
      wrongCode: `interface CssVariables {
  [name: \`--\${string}\`]: string;
}

const variables: CssVariables = {
  "--gap": "12px",
  "gap-large": "24px",
};`,
      compilerError: `index.ts(7,3): error TS2322: Type '{ "--gap": string; "gap-large": string; }' is not assignable to type 'CssVariables'.
  Object literal may only specify known properties, and '"gap-large"' does not exist in type 'CssVariables'.`,
      code: `interface CssVariables {
  [name: \`--\${string}\`]: string;
}

const variables: CssVariables = { "--gap": "12px", "--ink": "#223" };

function isVariable(name: string): name is \`--\${string}\` {
  return name.startsWith("--");
}

function resolve(name: string): string {
  return isVariable(name) ? variables[name] ?? "unset" : \`\${name} is not a variable\`;
}

console.log(["--gap", "--paper", "gap"].map(resolve));`,
      compilerResult: `No errors.`,
      output: `[ '12px', 'unset', 'gap is not a variable' ]`,
      note: `Patterns describe the shape of a key and nothing more. This one also matches "--" with nothing behind it.`
    },
    {
      heading: `3.2 Symbol keys for private annotations`,
      level: `advanced`,
      paragraphs: [
        `Symbol signatures are rare. They fit registries in which each module brings its own symbol, so that two modules can never overwrite each other's entry. Symbol keys are skipped by Object.keys and by JSON, which keeps such extras out of serialised data.`,
        `Before 4.4 symbols could not be used as index types, and code of this kind needed casts.`
      ],
      analogy: `Each inspector marks the crate with a stamp only he owns. Two inspectors may both write "checked", and you can still tell whose mark it is.`,
      wrongCode: `interface Marks {
  [mark: symbol]: string;
}

const marks: Marks = {};
marks["inspected"] = "yes";`,
      compilerError: `index.ts(6,1): error TS7053: Element implicitly has an 'any' type because expression of type '"inspected"' can't be used to index type 'Marks'.
  Property 'inspected' does not exist on type 'Marks'.`,
      code: `interface Marks {
  [mark: symbol]: string;
}

const weight = Symbol("checked");
const origin = Symbol("checked");

const marks: Marks = { [weight]: "4 kg" };
marks[origin] = "Ghana";

console.log(marks[weight], marks[origin]);
console.log(Object.keys(marks).length, JSON.stringify(marks));
console.log(Object.getOwnPropertySymbols(marks).length);`,
      compilerResult: `No errors.`,
      output: `4 kg Ghana
0 {}
2`,
      note: `The two symbols have the same description and are still different keys. The description is only for humans.`
    }
  ]
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. All or nothing`,
  level: `intermediate`,
  paragraphs: [
    `Suppose a function has two type parameters. The first cannot be inferred, the second can. You would like to write the first and leave the other to the compiler. TypeScript does not offer that. If you write brackets, you must fill in all parameters without a default. Inference is then off for the whole call.`,
    `The error is TS2558, Expected 2 type arguments, but got 1. Adding a default to the second parameter silences it, but does not help: the second is then set to its default and not inferred.`,
    `The reason is a decision in the language's design. A partial list could be a mistake as well as an intention, and the compiler does not want to guess which one it is. Proposals for a placeholder have been discussed for years, but none is part of the language.`
  ],
  analogy: `With a self-service checkout either you scan everything or the cashier does. If you scan one item and push the rest across to her, both of you stand there.`,
  wrongCode: `function readColumn<Row, Key extends keyof Row>(text: string, key: Key): Row[Key] {
  const row: Row = JSON.parse(text);
  return row[key];
}

interface Star {
  name: string;
  parsecs: number;
}

readColumn<Star>('{"name":"Vega","parsecs":7.7}', "parsecs");`,
  compilerError: `index.ts(11,12): error TS2558: Expected 2 type arguments, but got 1.`,
  code: `function readColumn<Row, Key extends keyof Row>(text: string, key: Key): Row[Key] {
  const row: Row = JSON.parse(text);
  return row[key];
}

interface Star {
  name: string;
  parsecs: number;
}

const distance = readColumn<Star, "parsecs">('{"name":"Vega","parsecs":7.7}', "parsecs");
console.log((distance * 3.26).toFixed(1), "light years");`,
  compilerResult: `No errors.`,
  output: `25.1 light years`,
  note: `The correct call mentions "parsecs" twice. That is the price of the rule, and the following sections show how to avoid it.`,
  mistakes: [
    `Adding a default just to be able to write fewer arguments. The parameter then loses the precise type.`,
    `Using a union such as Row[keyof Row] as return type to save the second parameter. The caller then has to narrow.`
  ],
  edgeCases: [
    `Types in annotations know no inference, so the rule does not come up there: missing arguments are replaced by defaults or reported.`
  ],
  subsections: [
    {
      heading: `3.1 Splitting the call in two`,
      level: `intermediate`,
      paragraphs: [
        `The established remedy is to use two functions. The first has the parameter that must be written, and returns a second one which has the parameters to be inferred. The call then has two pairs of parentheses: column<Star>()("parsecs").`,
        `The empty parentheses look strange at first. They mark the boundary between "I decide" and "you find out". If the first function can take a useful value, all the better: then both pairs make sense.`
      ],
      analogy: `At the tailor's you first choose the fabric, in words. After that he measures you, and for this you do not have to say anything.`,
      wrongCode: `interface Star {
  name: string;
  parsecs: number;
}

function sorter<Row>() {
  return <Key extends keyof Row>(key: Key) => (a: Row, b: Row): number => (a[key] < b[key] ? -1 : 1);
}

sorter<Star>()("distance");`,
      compilerError: `index.ts(10,16): error TS2345: Argument of type '"distance"' is not assignable to parameter of type 'keyof Star'.`,
      code: `interface Star {
  name: string;
  parsecs: number;
}

function sorter<Row>() {
  return <Key extends keyof Row>(key: Key) => (a: Row, b: Row): number => (a[key] < b[key] ? -1 : 1);
}

const by = sorter<Star>();
const stars: Star[] = [{ name: "Vega", parsecs: 7.7 }, { name: "Altair", parsecs: 5.1 }, { name: "Sirius", parsecs: 2.6 }];

console.log([...stars].sort(by("parsecs")).map((star) => star.name));
console.log([...stars].sort(by("name")).map((star) => star.name));`,
      compilerResult: `No errors.`,
      output: `[ 'Sirius', 'Altair', 'Vega' ]
[ 'Altair', 'Sirius', 'Vega' ]`,
      note: `Save the intermediate result under a good name. by("parsecs") reads better than a chain of parentheses, and Star is written only once.`
    },
    {
      heading: `3.2 Letting a value carry the type`,
      level: `intermediate`,
      paragraphs: [
        `The other way is to avoid the explicit argument altogether. If the type that cannot be inferred is attached to a value, everything can be inferred. Such a value can be a class, a parsing function, or a token object with a type parameter that exists for this purpose.`,
        `Dependency injection containers and storage helpers work like this. You declare the token once with its type, and after that nobody has to write angle brackets.`
      ],
      analogy: `A cloakroom tag says "hook 14, coat". Whoever presents it no longer has to explain what they are collecting.`,
      wrongCode: `class StorageKey<Value> {
  declare readonly valueType: Value;
  constructor(readonly name: string) {}
}

const store = new Map<string, unknown>();
function put<Value>(key: StorageKey<Value>, value: Value): void {
  store.set(key.name, value);
}

const lastTarget = new StorageKey<{ name: string }>("lastTarget");
put(lastTarget, { title: "Vega" });`,
      compilerError: `index.ts(12,19): error TS2345: Argument of type '{ title: string; }' is not assignable to parameter of type '{ name: string; }'.
  Object literal may only specify known properties, and 'title' does not exist in type '{ name: string; }'.`,
      code: `class StorageKey<Value> {
  constructor(readonly name: string, readonly parse: (raw: string) => Value) {}
}

const store = new Map<string, string>();
function put<Value>(key: StorageKey<Value>, value: Value): void {
  store.set(key.name, JSON.stringify(value));
}
function take<Value>(key: StorageKey<Value>): Value | undefined {
  const raw = store.get(key.name);
  return raw === undefined ? undefined : key.parse(raw);
}

const exposure = new StorageKey("exposure", (raw) => Number(raw));
const lens = new StorageKey("lens", (raw) => String(JSON.parse(raw)));

put(exposure, 30);
console.log((take(exposure) ?? 0) * 2);
console.log(take(lens)?.toUpperCase() ?? "no lens saved");`,
      compilerResult: `No errors.`,
      output: `60
no lens saved`,
      note: `In the second version the type is backed by a function that produces the value. This beats a token that only claims a type.`
    }
  ]
};

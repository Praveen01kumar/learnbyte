import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Environment checks and other special uses`,
  level: `advanced`,
  paragraphs: [
    `typeof has one ability no other expression has: applied to a name that was never declared, it returns "undefined" and does not throw. A direct comparison with undefined would raise a ReferenceError. Code that runs both in browsers and in Node depends on this to find out where it is.`,
    `TypeScript only knows what your lib setting and your declarations tell it. With the DOM library included, window has a type and is assumed to exist, so the compiler will not remind you to check. You have to know which runtimes your code will meet.`,
    `For a global that may or may not be injected by a build tool, declare it with undefined in its type. Then the compiler does insist on the check.`
  ],
  analogy: `Before moving into an office you ask whether it has a sink. Trying to wash your hands and flooding the floor is the other way to find out.`,
  wrongCode: `function pageWidth(): number {
  return window.innerWidth;
}

try {
  console.log(pageWidth());
} catch (error) {
  console.log(String(error));
}`,
  compilerError: `No compiler error. At runtime:
ReferenceError: window is not defined`,
  code: `declare const RELEASE_TAG: string | undefined;

function pageWidth(): number {
  return typeof window === "undefined" ? 1024 : window.innerWidth;
}

function release(): string {
  return typeof RELEASE_TAG === "string" ? RELEASE_TAG : "development";
}

console.log(pageWidth());
console.log(release());`,
  compilerResult: `No errors. declare emits no code, so RELEASE_TAG really does not exist when this runs in Node.`,
  output: `1024
development`,
  note: `Testing for the feature you need, such as typeof localStorage, ages better than testing for "browser". New runtimes offer some browser features and lack others.`,
  mistakes: [
    `Writing RELEASE_TAG === undefined for a name that may not exist. It throws before the comparison takes place.`,
    `Spreading environment checks over many files. Put them in one module and export plain values.`
  ],
  edgeCases: [
    `A let or const that is declared further down in the same scope is different: typeof on it before the declaration does throw, because the name exists but is not initialised.`
  ],
  subsections: [
    {
      heading: `6.1 A table keyed by typeof`,
      level: `intermediate`,
      paragraphs: [
        `When each kind of value needs its own handler, an object with the eight answers as keys can replace the switch. Type it with Record and the compiler demands an entry for each key, so none is forgotten.`,
        `You can get the union of the eight strings from the compiler itself. A function that returns typeof value has exactly that return type, and ReturnType extracts it.`
      ],
      analogy: `A switchboard with a labelled socket for each extension: if a socket is missing, you see the hole immediately, long before somebody rings that number.`,
      wrongCode: `function kindOf(value: unknown) {
  return typeof value;
}
type Kind = ReturnType<typeof kindOf>;

const labels: Record<Kind, string> = {
  string: "text",
  number: "number",
  boolean: "yes/no",
};`,
      compilerError: `index.ts(6,7): error TS2739: Type '{ string: string; number: string; boolean: string; }' is missing the following properties from type 'Record<"string" | "number" | "bigint" | "boolean" | "symbol" | "undefined" | "object" | "function", string>': bigint, symbol, undefined, object, function`,
      code: `function kindOf(value: unknown) {
  return typeof value;
}
type Kind = ReturnType<typeof kindOf>;

const labels: Record<Kind, string> = {
  string: "text",
  number: "number",
  bigint: "large number",
  boolean: "yes/no",
  symbol: "symbol",
  undefined: "empty",
  object: "record",
  function: "action",
};

const row = ["Lisbon", 12, false, undefined, { zip: "1100" }];
console.log(row.map((cell) => labels[kindOf(cell)]).join(" | "));`,
      compilerResult: `No errors.`,
      output: `text | number | yes/no | empty | record`,
      note: `A table gives you the label, not a narrowed value. If the handler needs the value itself in its precise type, stay with the switch.`
    },
    {
      heading: `6.2 Checking a whole array of one kind`,
      level: `advanced`,
      paragraphs: [
        `typeof looks at a single value. To learn that an unknown array holds only strings you need every together with a predicate callback. With the predicate in place, a successful every narrows the array itself.`,
        `This is the missing piece for validating lists that come from outside. Without the predicate, every returns a boolean and the elements stay what they were.`
      ],
      analogy: `To certify a crate of eggs as unbroken, someone has to look at each egg. Checking the first one and signing for the crate is how breakfast goes wrong.`,
      wrongCode: `function joinNames(input: unknown[]): string {
  if (input.every((entry) => typeof entry === "string")) {
    return input.map((entry) => entry.trim()).join(", ");
  }
  return "";
}`,
      compilerError: `index.ts(3,33): error TS18046: 'entry' is of type 'unknown'.`,
      code: `function isText(entry: unknown): entry is string {
  return typeof entry === "string";
}

function joinNames(input: unknown): string {
  if (Array.isArray(input) && input.every(isText)) {
    return input.map((entry: string) => entry.trim()).join(", ");
  }
  return "not a list of names";
}

console.log(joinNames(JSON.parse('["Ada ", " Linus"]')));
console.log(joinNames(JSON.parse('["Ada", 7]')));
console.log(joinNames("Ada"));`,
      compilerResult: `No errors.`,
      output: `Ada, Linus
not a list of names
not a list of names`,
      note: `An empty array passes every check, because every on nothing is true. Test the length as well if a list must not be empty.`
    }
  ]
};

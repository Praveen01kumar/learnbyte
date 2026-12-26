import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Error messages that point at the place`,
  level: `intermediate`,
  paragraphs: [
    `Strings with a prefix were good enough to begin with. They stop being so when a form wants to put the message next to the right input field. So replace the string by an issue: a path, which is a list of keys and indexes, and a message.`,
    `There are two ways to get the path. The parent can put its key in front of every issue that comes back, or it can hand the path down to the child. Handing down is simpler: check gets a second parameter, and the place that finds the problem already knows where it is.`,
    `Pass a new array to each child. It is tempting to keep one array and push and pop. All issues then hold a reference to the same array, and at the end every path is empty.`
  ],
  analogy: `"Something is broken in the hotel" keeps the caretaker busy all day. "Third floor, room 12, left tap" takes him five minutes.`,
  wrongCode: `interface Issue {
  path: (string | number)[];
  message: string;
}

const path: (string | number)[] = [];
const issues: Issue[] = [];
for (const key of ["organ", "bellows"]) {
  path.push(key);
  issues.push({ path, message: "missing" });
  path.pop();
}
console.log(issues);`,
  compilerError: `No compiler error. At runtime:
[ { path: [], message: 'missing' }, { path: [], message: 'missing' } ]`,
  code: `type Path = readonly (string | number)[];
interface Issue {
  readonly path: Path;
  readonly message: string;
}
type Outcome<T> = { ok: true; value: T } | { ok: false; issues: Issue[] };
interface Schema<T> {
  check: (input: unknown, path: Path) => Outcome<T>;
}

const pipes: Schema<number> = {
  check: (input, path) =>
    typeof input === "number" ? { ok: true, value: input } : { ok: false, issues: [{ path, message: "expected a number" }] },
};

function dictionary<T>(entry: Schema<T>): Schema<Map<string, T>> {
  return {
    check(input, path) {
      if (typeof input !== "object" || input === null) return { ok: false, issues: [{ path, message: "expected an object" }] };
      const value = new Map<string, T>();
      const issues: Issue[] = [];
      for (const [key, item] of Object.entries(input)) {
        const outcome = entry.check(item, [...path, key]);
        if (outcome.ok) value.set(key, outcome.value);
        else issues.push(...outcome.issues);
      }
      return issues.length > 0 ? { ok: false, issues } : { ok: true, value };
    },
  };
}

const organ = dictionary(dictionary(pipes));
console.log(organ.check({ great: { flute: 61 } }, []));
const broken = organ.check({ great: { flute: "many" }, swell: null }, []);
if (!broken.ok) for (const issue of broken.issues) console.log(issue.path, issue.message);`,
  compilerResult: `No errors.`,
  output: `{ ok: true, value: Map(1) { 'great' => Map(1) { 'flute' => 61 } } }
[ 'great', 'flute' ] expected a number
[ 'swell' ] expected an object`,
  note: `The type readonly (string | number)[] would have refused push in the wrong version. Declare paths readonly and the mistake cannot be written.`,
  mistakes: [
    `Storing the path as a finished string. A form library, a log and an API response want three different spellings.`,
    `Stopping at the first issue. The sender fixes one field, sends again, and hears about the next.`
  ],
  edgeCases: [
    `A list with ten thousand bad entries produces ten thousand issues. Cut the list off before you put it into a response.`
  ],
  subsections: [
    {
      heading: `4.1 Turning a path into readable text`,
      level: `beginner`,
      paragraphs: [
        `For people, write keys with a dot and indexes in brackets: puppets[1].name. Do it in a single function at the edge, where the message is shown.`,
        `Two details are easy to forget. An empty path means the value as a whole, and deserves a word such as "input". Keys may contain dots or spaces themselves, and then the bracket form with quotes is the only one that can be read without doubt.`
      ],
      analogy: `An address on an envelope and coordinates on a map describe the same house. The postman wants one and the pilot the other.`,
      wrongCode: `type Path = readonly (string | number)[];

function describe(path: Path): string {
  path.unshift("input");
  return path.join(".");
}`,
      compilerError: `index.ts(4,8): error TS2339: Property 'unshift' does not exist on type 'Path'.`,
      code: `type Path = readonly (string | number)[];

function describe(path: Path): string {
  if (path.length === 0) return "input";
  return path
    .map((part, index) => {
      if (typeof part === "number") return \`[\${part}]\`;
      if (!/^[\\w$]+$/.test(part)) return \`[\${JSON.stringify(part)}]\`;
      return index === 0 ? part : \`.\${part}\`;
    })
    .join("");
}

console.log(describe(["puppets", 1, "name"]));
console.log(describe(["stage", "size in cm", 0]));
console.log(describe([]));`,
      compilerResult: `No errors.`,
      output: `puppets[1].name
stage["size in cm"][0]
input`,
      note: `typeof part tells an index from a key. That is why numbers are kept as numbers in the path.`
    },
    {
      heading: `4.2 Saying what arrived without repeating it`,
      level: `intermediate`,
      paragraphs: [
        `"expected number" is half an answer. "expected number, got string" is better, and "missing" is better still when nothing came at all. A small function can name what it received, with separate words for null, lists and undefined, for which typeof is not helpful.`,
        `Name the kind and not the content. Validation messages land in log files and in responses, and the input may be private: somebody typed a diary entry into the wrong field. The type is enough for whoever has to fix the sender.`
      ],
      analogy: `The receptionist says "that is not a room key" across the lobby. Reading aloud what is printed on the card you gave her by mistake would be another matter.`,
      wrongCode: `const message = (expected: string, input: unknown) => \`expected \${expected}, got \${input}\`;

console.log(message("number", { mood: "sad" }));
console.log(message("number", []));
console.log(message("number", "dear diary, today I"));`,
      compilerError: `No compiler error. At runtime:
expected number, got [object Object]
expected number, got 
expected number, got dear diary, today I`,
      code: `function kindOf(input: unknown): string {
  if (input === undefined) return "nothing";
  if (input === null) return "null";
  if (Array.isArray(input)) return \`a list of \${input.length}\`;
  if (typeof input === "number" && Number.isNaN(input)) return "NaN";
  return typeof input;
}

const message = (expected: string, input: unknown) =>
  input === undefined ? \`missing, expected \${expected}\` : \`expected \${expected}, got \${kindOf(input)}\`;

for (const input of [undefined, null, [1, 2], Number("x"), "dear diary, today I"]) {
  console.log(message("number", input));
}`,
      compilerResult: `No errors.`,
      output: `missing, expected number
expected number, got null
expected number, got a list of 2
expected number, got NaN
expected number, got string`,
      note: `Keep the messages in one place like this, and a translated version of your library needs one more function instead of a search through all schemas.`
    }
  ]
};

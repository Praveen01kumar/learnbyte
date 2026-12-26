import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Entry desk of a puppet theatre festival`,
  description: [
    `Now the parts go into one file. Troupes send their entries as JSON, with a title, a length written as text, a form that depends on the kind of stage, optional notes and a list of helpers. The library in the upper half knows nothing about puppets. The lower half contains only definitions, and the type Entry is derived from them.`,
    `Compare the last lines of the program with the output. A correct entry arrives with the length as a number, and a bad one produces all its issues at once, each with a place.`,
    `Good next steps are the variant function from topic five, for stage types that need their own extra fields, a strict mode for unknown keys, and moving the library into its own module with tests.`
  ],
  code: `type Path = readonly (string | number)[];
interface Issue {
  readonly path: Path;
  readonly message: string;
}
type Outcome<T> = { ok: true; value: T } | { ok: false; issues: Issue[] };
interface Schema<T> {
  check: (input: unknown, path?: Path) => Outcome<T>;
}
interface OptionalSchema<T> extends Schema<T | undefined> {
  readonly optional: true;
}
type Infer<S> = S extends Schema<infer T> ? T : never;
type Shape = Record<string, Schema<unknown>>;
type OptionalKeys<S> = { [K in keyof S]: S[K] extends OptionalSchema<unknown> ? K : never }[keyof S];
type Flatten<T> = { [K in keyof T]: T[K] };
type ObjectOf<S> = Flatten<
  { [K in Exclude<keyof S, OptionalKeys<S>>]: Infer<S[K]> } & { [K in OptionalKeys<S>]?: Infer<S[K]> }
>;

const pass = <T>(value: T): Outcome<T> => ({ ok: true, value });
const fail = (path: Path, message: string): { ok: false; issues: Issue[] } => ({ ok: false, issues: [{ path, message }] });

const text: Schema<string> = {
  check: (input, path = []) => (typeof input === "string" ? pass(input) : fail(path, "expected text")),
};

function oneOf<T extends string>(...allowed: readonly T[]): Schema<T> {
  return {
    check(input, path = []) {
      const match = allowed.find((word) => word === input);
      return match === undefined ? fail(path, \`expected \${allowed.join(" or ")}\`) : pass(match);
    },
  };
}

function optional<T>(inner: Schema<T>): OptionalSchema<T> {
  return { optional: true, check: (input, path) => (input === undefined ? pass(undefined) : inner.check(input, path)) };
}

function array<T>(element: Schema<T>): Schema<T[]> {
  return {
    check(input, path = []) {
      if (!Array.isArray(input)) return fail(path, "expected a list");
      const items: unknown[] = input;
      const outcomes = items.map((item, index) => element.check(item, [...path, index]));
      const issues = outcomes.flatMap((outcome) => (outcome.ok ? [] : outcome.issues));
      return issues.length > 0 ? { ok: false, issues } : pass(outcomes.flatMap((o) => (o.ok ? [o.value] : [])));
    },
  };
}

function object<S extends Shape>(shape: S): Schema<ObjectOf<S>> {
  return {
    check(input, path = []) {
      if (typeof input !== "object" || input === null || Array.isArray(input)) return fail(path, "expected an object");
      const source = new Map<string, unknown>(Object.entries(input));
      const value: Record<string, unknown> = {};
      const issues: Issue[] = [];
      for (const [key, field] of Object.entries(shape)) {
        const outcome = field.check(source.get(key), [...path, key]);
        if (!outcome.ok) issues.push(...outcome.issues);
        else if (outcome.value !== undefined) value[key] = outcome.value;
      }
      return issues.length > 0 ? { ok: false, issues } : pass(value as ObjectOf<S>);
    },
  };
}

function refine<T>(schema: Schema<T>, test: (value: T) => boolean, message: string): Schema<T> {
  return {
    check(input, path = []) {
      const outcome = schema.check(input, path);
      return outcome.ok && !test(outcome.value) ? fail(path, message) : outcome;
    },
  };
}
function transform<A, B>(schema: Schema<A>, convert: (value: A) => B): Schema<B> {
  return {
    check(input, path) {
      const outcome = schema.check(input, path);
      return outcome.ok ? pass(convert(outcome.value)) : outcome;
    },
  };
}

// ---- the festival ----
const filled = refine(text, (value) => value.trim() !== "", "must not be empty");
const length = transform(refine(text, (value) => /^\\d+ min$/.test(value), 'expected a length like "40 min"'), (value) => parseInt(value, 10));

const Entry = object({
  title: filled,
  length,
  stage: oneOf("hand", "shadow", "string"),
  notes: optional(text),
  crew: array(object({ name: filled, role: oneOf("player", "light", "music") })),
});
type Entry = Infer<typeof Entry>;

const where = (path: Path) => path.map((part) => (typeof part === "number" ? \`[\${part}]\` : \`.\${part}\`)).join("").replace(/^\\./, "") || "input";
const summary = ({ title, length: minutes, stage, crew }: Entry) => \`\${title}: \${stage} puppets, \${minutes} minutes, crew of \${crew.length}\`;

const letters = [
  '{"title":"The Paper Moon","length":"40 min","stage":"shadow","crew":[{"name":"Sanna","role":"player"}]}',
  '{"title":" ","length":"long","stage":"glove","crew":[{"name":"Ivo","role":"player"},{"name":"Ulla","role":"cook"}]}',
  '["not an entry"]',
];
for (const letter of letters) {
  const outcome = Entry.check(JSON.parse(letter));
  if (outcome.ok) console.log("accepted", summary(outcome.value));
  else for (const { path, message } of outcome.issues) console.log("  issue at", where(path) + ":", message);
}`,
  compilerResult: `No errors.`,
  output: `accepted The Paper Moon: shadow puppets, 40 minutes, crew of 1
  issue at title: must not be empty
  issue at length: expected a length like "40 min"
  issue at stage: expected hand or shadow or string
  issue at crew[1].role: expected player or light or music
  issue at input: expected an object`
};

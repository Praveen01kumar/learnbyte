import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Values that can take several forms`,
  level: `advanced`,
  paragraphs: [
    `A field may hold a number or the word "unlimited". union takes several schemas, asks them one after another and returns the first success. The static type is the union of the inferred types, and with a rest parameter and an indexed access it is short: Infer<S[number]>.`,
    `The order can matter. If two members accept the same input, the first one wins, so put the more specific schema in front.`,
    `Failure is the hard part. When all members refuse, you have several lists of issues, and none is more right than the others. Showing all of them overwhelms people. A single sentence that names the alternatives is a fair compromise for simple members.`
  ],
  analogy: `The lost property office asks the bag department, then the umbrella department. As soon as one of them says "ours", the search is over. If all say no, you do not want to hear each clerk's reasons.`,
  wrongCode: `type Tickets = number | "unlimited";

function announce(tickets: Tickets): string {
  return tickets.toFixed(0) + " tickets left";
}`,
  compilerError: `index.ts(4,18): error TS2339: Property 'toFixed' does not exist on type 'Tickets'.
  Property 'toFixed' does not exist on type '"unlimited"'.`,
  code: `type Outcome<T> = { ok: true; value: T } | { ok: false; expected: string };
interface Schema<T> {
  check: (input: unknown) => Outcome<T>;
}
type Infer<S> = S extends Schema<infer T> ? T : never;

function literal<T extends string>(word: T): Schema<T> {
  return { check: (input) => (input === word ? { ok: true, value: word } : { ok: false, expected: \`"\${word}"\` }) };
}
const whole: Schema<number> = {
  check: (input) =>
    typeof input === "number" && Number.isInteger(input) ? { ok: true, value: input } : { ok: false, expected: "a whole number" },
};

function union<S extends readonly Schema<unknown>[]>(...members: S): Schema<Infer<S[number]>> {
  return {
    check(input) {
      const expected: string[] = [];
      for (const member of members) {
        const outcome = member.check(input);
        if (outcome.ok) return { ok: true, value: outcome.value as Infer<S[number]> };
        expected.push(outcome.expected);
      }
      return { ok: false, expected: expected.join(" or ") };
    },
  };
}

const tickets = union(whole, literal("unlimited"));
type Tickets = Infer<typeof tickets>;
const announce = (left: Tickets) => (left === "unlimited" ? "come in" : \`\${left} tickets left\`);

for (const input of [12, "unlimited", 2.5]) {
  const outcome = tickets.check(input);
  console.log(outcome.ok ? announce(outcome.value) : \`expected \${outcome.expected}\`);
}`,
  compilerResult: `No errors.`,
  output: `12 tickets left
come in
expected a whole number or "unlimited"`,
  note: `Infer is distributive, so applying it to a union of schemas gives the union of their types without extra work.`,
  mistakes: [
    `Using union for objects with a common tag field. It works, and its error messages are close to useless. The next section has the better tool.`,
    `Putting a permissive member such as "any string" first. Members behind it are never asked.`
  ],
  edgeCases: [
    `Every member is tried until one accepts, so a union of many large object schemas does the work several times.`
  ],
  subsections: [
    {
      heading: `5.1 Choosing the branch by a tag`,
      level: `advanced`,
      paragraphs: [
        `When every member is an object with the same tag field, look at the tag first and ask only the matching schema. The issues then come from the branch the sender meant. With a table from tag to schema, the lookup is direct, however many members there are.`,
        `The type can prevent a nasty slip, a table key that does not agree with the literal inside the schema. The constraint requires that the schema stored under a key produces an object whose tag is that key. Mix up two entries and the call does not compile.`
      ],
      analogy: `At the hospital reception they ask "accident or appointment?" first. After that you fill in a single form and not all of them to see which one fits.`,
      wrongCode: `interface Schema<T> {
  check: (input: unknown) => T | undefined;
}
function variant<M extends { [Key in keyof M]: Schema<{ act: Key }> }>(members: M): M {
  return members;
}

declare const song: Schema<{ act: "song"; verses: number }>;
declare const dance: Schema<{ act: "dance"; dancers: number }>;
variant({ song: dance, dance: song });`,
      compilerError: `index.ts(10,11): error TS2322: Type 'Schema<{ act: "dance"; dancers: number; }>' is not assignable to type 'Schema<{ act: "song"; }>'.
  Type '{ act: "dance"; dancers: number; }' is not assignable to type '{ act: "song"; }'.
    Types of property 'act' are incompatible.
      Type '"dance"' is not assignable to type '"song"'.
index.ts(10,24): error TS2322: Type 'Schema<{ act: "song"; verses: number; }>' is not assignable to type 'Schema<{ act: "dance"; }>'.
  Type '{ act: "song"; verses: number; }' is not assignable to type '{ act: "dance"; }'.
    Types of property 'act' are incompatible.
      Type '"song"' is not assignable to type '"dance"'.`,
      code: `interface Schema<T> {
  check: (input: object) => T | string;
}
type Infer<S> = S extends Schema<infer T> ? T : never;

function variant<M extends { [Key in keyof M]: Schema<{ act: Key }> }>(members: M): Schema<Infer<M[keyof M]>> {
  const table = new Map<unknown, Schema<Infer<M[keyof M]>>>(Object.entries(members));
  return {
    check(input) {
      const tag: unknown = "act" in input ? input.act : undefined;
      return table.get(tag)?.check(input) ?? \`act must be one of: \${[...table.keys()].join(", ")}\`;
    },
  };
}

const song: Schema<{ act: "song"; verses: number }> = {
  check: (input) =>
    "verses" in input && typeof input.verses === "number" ? { act: "song", verses: input.verses } : "song needs verses",
};
const dance: Schema<{ act: "dance"; dancers: number }> = {
  check: (input) =>
    "dancers" in input && typeof input.dancers === "number" ? { act: "dance", dancers: input.dancers } : "dance needs dancers",
};

const evening = variant({ song, dance });
for (const input of [{ act: "song", verses: 3 }, { act: "dance" }, { act: "magic" }]) {
  const result = evening.check(input);
  if (typeof result === "string") console.log("problem:", result);
  else console.log(result.act === "song" ? \`\${result.verses} verses\` : \`\${result.dancers} dancers\`);
}`,
      compilerResult: `No errors.`,
      output: `3 verses
problem: dance needs dancers
problem: act must be one of: song, dance`,
      note: `The result still narrows by act in the last line. A union that is inferred from schemas behaves like one you wrote by hand.`
    },
    {
      heading: `5.2 Schemas that contain themselves`,
      level: `advanced`,
      paragraphs: [
        `Trees refer to themselves: a comment has replies, which are comments. A const cannot be used while its own initialiser is running, so wrap the reference in a function. lazy takes such a function and calls it at the first check, when the constant has long been set.`,
        `The type needs help too. To infer the type of the schema, the compiler would need the type of the schema. It gives up with TS7022. Break the circle by writing the interface by hand and annotating the constant with Schema<Reply>. This is the one place where you keep a handwritten type, and since the annotation is checked, it cannot drift.`
      ],
      analogy: `The word "ancestor" is explained in the dictionary as "a parent, or an ancestor of a parent". You understand it at once, because you only look further when you need the next step.`,
      wrongCode: `interface Schema<T> {
  check: (input: unknown) => T | undefined;
}
declare function listOf<T>(element: Schema<T>): Schema<T[]>;
declare function lazy<T>(get: () => Schema<T>): Schema<T>;

const reply = listOf(lazy(() => reply));`,
      compilerError: `index.ts(7,7): error TS7022: 'reply' implicitly has type 'any' because it does not have a type annotation and is referenced directly or indirectly in its own initializer.`,
      code: `interface Schema<T> {
  check: (input: unknown) => T | undefined;
}
interface Reply {
  author: string;
  replies: Reply[];
}

function lazy<T>(get: () => Schema<T>): Schema<T> {
  return { check: (input) => get().check(input) };
}
function listOf<T>(element: Schema<T>): Schema<T[]> {
  return {
    check(input) {
      if (!Array.isArray(input)) return undefined;
      const items: unknown[] = input;
      const good = items.flatMap((item) => element.check(item) ?? []);
      return good.length === items.length ? good : undefined;
    },
  };
}

const replyList: Schema<Reply[]> = listOf(lazy(() => reply));
const reply: Schema<Reply> = {
  check(input) {
    if (typeof input !== "object" || input === null || !("author" in input) || !("replies" in input)) return undefined;
    const replies = replyList.check(input.replies);
    return typeof input.author === "string" && replies ? { author: input.author, replies } : undefined;
  },
};

const depth = (node: Reply): number => 1 + Math.max(0, ...node.replies.map(depth));
const thread = reply.check(JSON.parse('{"author":"Runa","replies":[{"author":"Odd","replies":[]}]}'));
console.log(thread ? \`depth \${depth(thread)}\` : "invalid");
console.log(reply.check({ author: "Runa", replies: [{ author: 5, replies: [] }] }));`,
      compilerResult: `No errors.`,
      output: `depth 2
undefined`,
      note: `Recursion follows the data. A hostile sender can nest thousands of levels and exhaust the call stack, so limit the size of the input or count the depth.`
    }
  ]
};

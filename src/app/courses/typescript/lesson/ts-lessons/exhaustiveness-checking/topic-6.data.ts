import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Two unions at once and matching functions`,
  level: `advanced`,
  paragraphs: [
    `Sometimes a decision depends on two values: the state of a door and the command it receives. Checking them one after the other works if you nest: a switch in a switch, each complete by itself. The check of a flat list of combined ifs does not work, because comparing a pair does not narrow either variable alone.`,
    `A trick for literals is to join both into one word. A template string with as const has the type of all combinations, and a switch over this word can be checked. With three times three members that is nine labels, which is still readable.`,
    `A nested table does the same without a switch: Record<State, Record<Command, Result>>. You see all the combinations as a grid, and a gap in the grid is an error.`
  ],
  analogy: `For a chessboard you do not say "I have looked at all the rows and at some columns". You go through square by square, and 64 squares are a number you can check.`,
  wrongCode: `type Door = "open" | "shut";
type Command = "push" | "lock";

function react(door: Door, command: Command): string {
  if (door === "open" && command === "push") return "swings";
  if (door === "open" && command === "lock") return "error";
  if (door === "shut" && command === "push") return "opens";
  if (door === "shut" && command === "lock") return "locks";
  return door satisfies never;
}`,
  compilerError: `index.ts(9,25): error TS1360: Type 'string' does not satisfy the expected type 'never'.
  Type 'string' is not assignable to type 'never'.`,
  code: `type Door = "open" | "shut";
type Command = "push" | "lock";

function react(door: Door, command: Command): string {
  const situation = \`\${door} \${command}\` as const;
  switch (situation) {
    case "open push":
      return "swings";
    case "open lock":
      return "error";
    case "shut push":
      return "opens";
    case "shut lock":
      return "locks";
    default:
      return situation satisfies never;
  }
}

const grid: Record<Door, Record<Command, number>> = {
  open: { push: 1, lock: 0 },
  shut: { push: 2, lock: 3 },
};

console.log(react("shut", "lock"), grid.shut.lock);
console.log(react("open", "push"), grid.open.push);`,
  compilerResult: `No errors.`,
  output: `locks 3
swings 1`,
  note: `The wrong version covers all four combinations, and the compiler rejects it all the same. The logic is right, but it goes beyond what narrowing can follow.`,
  mistakes: [
    `Nesting switches and checking only the inner one.`,
    `Joining objects into a template string. Only literal types of strings, numbers and booleans give useful combinations.`
  ],
  edgeCases: [
    `The number of combinations is the product of the members. From about twenty on, a table in a file of its own is easier to maintain than a switch.`
  ],
  subsections: [
    {
      heading: `6.1 A match function`,
      level: `advanced`,
      paragraphs: [
        `You can put the table of functions into a general helper: match(value, { ... }) takes a value with a tag and an object with a function per variant. The type of the object demands all tags, and each function gets its own variant.`,
        `The advantage over a switch is that it is an expression. You can assign the result directly or use it inside a template. The price is a helper with two assertions inside, since the compiler cannot follow the connection between tag and handler.`
      ],
      analogy: `An interpreter booth for each language stands ready at the conference. You say which language you speak, and you are taken to the right door. The organiser made sure beforehand that no door is missing.`,
      wrongCode: `type Handlers<U extends { kind: string }, R> = {
  [K in U["kind"]]: (value: Extract<U, { kind: K }>) => R;
};
declare function match<U extends { kind: string }, R>(value: U, handlers: Handlers<U, R>): R;

type Song = { kind: "live"; venue: string } | { kind: "studio"; takes: number };
declare const song: Song;

const label: string = match(song, {
  live: (value) => \`live at \${value.venue}\`,
});`,
      compilerError: `index.ts(9,35): error TS2345: Argument of type '{ live: (value: { kind: "live"; venue: string; }) => string; }' is not assignable to parameter of type 'Handlers<Song, string>'.
  Property 'studio' is missing in type '{ live: (value: { kind: "live"; venue: string; }) => string; }' but required in type 'Handlers<Song, string>'.`,
      code: `type Handlers<U extends { kind: string }, R> = {
  [K in U["kind"]]: (value: Extract<U, { kind: K }>) => R;
};

function match<U extends { kind: string }, R>(value: U, handlers: Handlers<U, R>): R {
  const kind: U["kind"] = value.kind;
  const handler = handlers[kind] as (value: U) => R;
  return handler(value);
}

type Song = { kind: "live"; venue: string } | { kind: "studio"; takes: number };

const describe = (song: Song): string =>
  match(song, {
    live: ({ venue }) => \`recorded at \${venue}\`,
    studio: ({ takes }) => \`finished after \${takes} takes\`,
  });

console.log(describe({ kind: "live", venue: "Dock 9" }));
console.log(describe({ kind: "studio", takes: 14 }));`,
      compilerResult: `No errors.`,
      output: `recorded at Dock 9
finished after 14 takes`,
      note: `Before adopting such a helper, ask whether the team likes it. A switch needs no explanation.`
    },
    {
      heading: `6.2 Handling only part of a union on purpose`,
      level: `intermediate`,
      paragraphs: [
        `Not each function has to deal with everything. If a function is only responsible for some members, say so in the parameter type: Exclude<Status, "archived">. The switch inside is complete for that smaller union, and callers have to deal with the rest beforehand.`,
        `This is better than a branch that throws "cannot happen here". The compiler enforces the rule and nobody has to read a comment.`
      ],
      analogy: `The children's doctor does not treat adults. She does not write "adults: error" in every file. The sign at the entrance does the job.`,
      wrongCode: `type Status = "new" | "active" | "archived";
type Editable = Exclude<Status, "archived">;

function edit(status: Editable): string {
  return status === "new" ? "fill in the form" : "change the form";
}

const current = "archived" as Status;
console.log(edit(current));`,
      compilerError: `index.ts(9,18): error TS2345: Argument of type 'Status' is not assignable to parameter of type 'Editable'.
  Type '"archived"' is not assignable to type 'Editable'.`,
      code: `type Status = "new" | "active" | "archived";
type Editable = Exclude<Status, "archived">;

function edit(status: Editable): string {
  switch (status) {
    case "new":
      return "fill in the form";
    case "active":
      return "change the form";
  }
}

function openRecord(status: Status): string {
  return status === "archived" ? "read only" : edit(status);
}

console.log(openRecord("active"));
console.log(openRecord("archived"));`,
      compilerResult: `No errors.`,
      output: `change the form
read only`,
      note: `If a new status is added, Editable contains it automatically and edit reports the gap. With Extract<Status, "new" | "active"> the new one would be left out, and the error would appear in openRecord.`
    }
  ]
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Narrowing with if and switch`,
  level: `beginner`,
  paragraphs: [
    `Every check that compares the tag narrows. With two variants an if and an early return are enough. With three or more, a switch on the tag gives each variant its own block, and the code takes on the form of the type.`,
    `In each case you see just the properties of that variant. Autocomplete shows the right ones and a property from a neighbouring variant is an error. This is what makes later changes safe: rename a property in the type, and the compiler lists the blocks to be adjusted.`,
    `Cases can be grouped. Two case labels in front of the same block give you the union of both variants, with everything they have in common.`
  ],
  analogy: `In the kitchen of a restaurant the orders hang on a rail, each with "grill", "salad" or "dessert" at the top. Every station takes its own and does not even read the others.`,
  wrongCode: `type Notice =
  | { type: "mail"; address: string; subject: string }
  | { type: "sms"; phone: string }
  | { type: "push"; deviceId: string };

function target(notice: Notice): string {
  switch (notice.type) {
    case "mail":
      return notice.address;
    case "sms":
    case "push":
      return notice.phone;
  }
}`,
  compilerError: `index.ts(12,21): error TS2339: Property 'phone' does not exist on type '{ type: "sms"; phone: string; } | { type: "push"; deviceId: string; }'.
  Property 'phone' does not exist on type '{ type: "push"; deviceId: string; }'.`,
  code: `type Notice =
  | { type: "mail"; address: string; subject: string }
  | { type: "sms"; phone: string }
  | { type: "push"; deviceId: string };

function target(notice: Notice): string {
  switch (notice.type) {
    case "mail":
      return \`\${notice.address} (\${notice.subject})\`;
    case "sms":
      return notice.phone;
    case "push":
      return \`device \${notice.deviceId}\`;
  }
}

const outbox: Notice[] = [
  { type: "sms", phone: "555-0162" },
  { type: "mail", address: "desk@example.org", subject: "Bike ready" },
];
outbox.forEach((notice) => console.log(target(notice)));`,
  compilerResult: `No errors.`,
  output: `555-0162
desk@example.org (Bike ready)`,
  note: `Because all cases return, the function needs no final return. Add a fourth variant and the declared return type string makes the compiler complain. The lesson on exhaustiveness checking builds on that.`,
  mistakes: [
    `Adding a default that returns something harmless. It swallows new variants without a word.`,
    `Comparing the tag with a misspelled word and expecting it to fail at runtime. TypeScript reports it as TS2678 in a case and as TS2367 in an if.`
  ],
  edgeCases: [
    `Object maps can replace a switch, but the lookup gives you a function whose argument the compiler cannot connect with the variant. You will see the solution further down.`
  ],
  subsections: [
    {
      heading: `2.1 null as a discriminant`,
      level: `beginner`,
      paragraphs: [
        `Some data comes in pairs: either there is an error or there is a value. If one of the two properties is null in each variant, you do not need an additional tag. Comparing with null chooses the variant, since null is a literal type as well.`,
        `A truthiness check works if the other side can never be falsy. An Error object is always truthy. A number or a string is not, and there you should compare explicitly.`
      ],
      analogy: `A letter box holds either a letter or a card saying "nothing today". If you find the card, you know there is no letter. You do not look for one behind it.`,
      wrongCode: `type Weighing =
  | { problem: null; grams: number }
  | { problem: string; grams: null };

function price(result: Weighing): number {
  return result.grams * 0.02;
}`,
      compilerError: `index.ts(6,10): error TS18047: 'result.grams' is possibly 'null'.`,
      code: `type Weighing =
  | { problem: null; grams: number }
  | { problem: string; grams: null };

function price(result: Weighing): string {
  if (result.problem !== null) {
    return \`not weighed: \${result.problem}\`;
  }
  return (result.grams * 0.02).toFixed(2);
}

console.log(price({ problem: null, grams: 450 }));
console.log(price({ problem: "scale not level", grams: null }));`,
      compilerResult: `No errors.`,
      output: `9.00
not weighed: scale not level`,
      note: `It is fine for two variants. With three, an explicit status is far easier to read than a pattern of nulls.`
    },
    {
      heading: `2.2 Filtering a list by its tag`,
      level: `intermediate`,
      paragraphs: [
        `Within a list of mixed variants you often need only one sort. filter with a comparison returns the right elements and the wrong type in TypeScript 5.0, because a callback that returns boolean does not carry the narrowing outside.`,
        `Write the predicate with Extract. It selects the member whose tag matches, so you do not need a name for each variant. A generic helper that takes the tag as an argument covers all of them.`
      ],
      analogy: `"Give me all the red files" is an instruction for a person who then knows that the pile holds red files. A person who gets the pile without the instruction has to look at the colour again.`,
      wrongCode: `type Entry = { kind: "note"; text: string } | { kind: "photo"; width: number };
declare const diary: Entry[];

const widths = diary.filter((entry) => entry.kind === "photo").map((photo) => photo.width);`,
      compilerError: `index.ts(4,85): error TS2339: Property 'width' does not exist on type 'Entry'.
  Property 'width' does not exist on type '{ kind: "note"; text: string; }'.`,
      code: `type Entry =
  | { kind: "note"; text: string }
  | { kind: "photo"; width: number }
  | { kind: "place"; town: string };
type EntryOf<K extends Entry["kind"]> = Extract<Entry, { kind: K }>;

function only<K extends Entry["kind"]>(entries: Entry[], kind: K): EntryOf<K>[] {
  return entries.filter((entry): entry is EntryOf<K> => entry.kind === kind);
}

const diary: Entry[] = [
  { kind: "place", town: "Visby" },
  { kind: "photo", width: 1200 },
  { kind: "photo", width: 800 },
];
console.log(only(diary, "photo").map((photo) => photo.width));
console.log(only(diary, "place")[0]?.town, only(diary, "note").length);`,
      compilerResult: `No errors.`,
      output: `[ 1200, 800 ]
Visby 0`,
      note: `Entry["kind"] is the union of all tags. Derive it from the type, so that you never keep a second list.`
    }
  ]
};

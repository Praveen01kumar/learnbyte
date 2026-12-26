import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. One member of a discriminated union`,
  level: `intermediate`,
  paragraphs: [
    `This is the use you will meet most. A discriminated union describes all variants of something, each with a tag. Extract with an object type that mentions only the tag gives you the full variant, including every other field.`,
    `The second argument is a small pattern such as { step: "bake" }. Only the member whose step is "bake" can be assigned to it. Additional properties do not disturb the match, since having more than the pattern asks for is allowed.`,
    `Now functions for single variants can have exact parameter types. You do not need a named interface for each variant, although naming them is fine too. Extract helps most when the union comes from a library or generated code and the variants have no names.`
  ],
  analogy: `In a stack of forms, all travel claims carry a red corner. Ask for "red corner" and you receive complete claims, with receipts attached. You did not have to describe the receipts.`,
  wrongCode: `type BakeryStep =
  | { step: "mix"; minutes: number }
  | { step: "rest"; hours: number }
  | { step: "bake"; minutes: number; celsius: number };

type BakeStep = Extract<BakeryStep, { step: "bake" }>;

const oven: BakeStep = { step: "bake", minutes: 40 };`,
  compilerError: `index.ts(8,7): error TS2741: Property 'celsius' is missing in type '{ step: "bake"; minutes: number; }' but required in type '{ step: "bake"; minutes: number; celsius: number; }'.`,
  code: `type BakeryStep =
  | { step: "mix"; minutes: number }
  | { step: "rest"; hours: number }
  | { step: "bake"; minutes: number; celsius: number };

type BakeStep = Extract<BakeryStep, { step: "bake" }>;

function ovenDisplay(step: BakeStep): string {
  return \`\${step.celsius}C for \${step.minutes} min\`;
}

const recipe: BakeryStep[] = [
  { step: "mix", minutes: 10 },
  { step: "rest", hours: 12 },
  { step: "bake", minutes: 40, celsius: 230 },
];

for (const step of recipe) {
  if (step.step === "bake") console.log(ovenDisplay(step));
}`,
  compilerResult: `No errors.`,
  output: `230C for 40 min`,
  note: `Inside the if, normal narrowing produces the same type as Extract. That is why the call needs no assertion.`,
  mistakes: [
    `Passing the tag alone, as in Extract<BakeryStep, "bake">. The members are objects, so a string literal matches none of them.`,
    `Copying a variant into a new interface to give it a name. Write type BakeStep = Extract<...> and it stays linked.`
  ],
  edgeCases: [
    `If the union is not a real discriminated union and two variants share a tag, Extract returns both.`
  ],
  subsections: [
    {
      heading: `3.1 A lookup helper with a checked tag`,
      level: `intermediate`,
      paragraphs: [
        `Typing the pattern everywhere gets tedious, and a wrong tag gives you never without any complaint. A tiny generic alias fixes both. It accepts only tags that exist and builds the pattern for you.`,
        `Read Alarm["kind"] as "the union of all tags". Used as the constraint, it turns a misspelled tag into an error at the place where you typed it.`
      ],
      analogy: `At the wardrobe you hand over a numbered token. The attendant knows only the numbers that were given out and refuses 512 at once, rather than searching the racks and returning with nothing.`,
      wrongCode: `type Alarm =
  | { kind: "smoke"; room: string }
  | { kind: "leak"; litres: number };

type AlarmOf<K extends Alarm["kind"]> = Extract<Alarm, { kind: K }>;

type Quiet = Extract<Alarm, { kind: "smok" }>;
type Loud = AlarmOf<"smok">;`,
      compilerError: `index.ts(8,21): error TS2344: Type '"smok"' does not satisfy the constraint '"smoke" | "leak"'.`,
      code: `type Alarm =
  | { kind: "smoke"; room: string }
  | { kind: "leak"; litres: number };

type AlarmOf<K extends Alarm["kind"]> = Extract<Alarm, { kind: K }>;

const describeSmoke = (alarm: AlarmOf<"smoke">): string => \`smoke in \${alarm.room}\`;
const describeLeak = (alarm: AlarmOf<"leak">): string => \`\${alarm.litres} l on the floor\`;

console.log(describeSmoke({ kind: "smoke", room: "archive" }));
console.log(describeLeak({ kind: "leak", litres: 30 }));`,
      compilerResult: `No errors.`,
      output: `smoke in archive
30 l on the floor`,
      note: `In the wrong example the line with Quiet compiles. It is simply never, and you would find out much later. Only the helper reports the typo.`
    },
    {
      heading: `3.2 Filtering an array down to one variant`,
      level: `intermediate`,
      paragraphs: [
        `Types alone filter nothing at runtime. To get the matching elements out of an array you need a check, and you want its result typed as the variant. A generic function with a type predicate connects the two.`,
        `The tag you pass at runtime is also the type argument K, so value and type cannot disagree.`
      ],
      analogy: `You ask the archive for "all complaints from the folder" and they bring complaints. The request slip and the search are about the same word, so you are not surprised by a birthday card.`,
      wrongCode: `type Entry =
  | { type: "income"; amount: number }
  | { type: "expense"; amount: number; shop: string };

const ledger: Entry[] = [{ type: "expense", amount: 12, shop: "Kiosk" }];
const shops = ledger.filter((entry) => entry.type === "expense").map((entry) => entry.shop);`,
      compilerError: `index.ts(6,87): error TS2339: Property 'shop' does not exist on type 'Entry'.
  Property 'shop' does not exist on type '{ type: "income"; amount: number; }'.`,
      code: `type Entry =
  | { type: "income"; amount: number }
  | { type: "expense"; amount: number; shop: string };

function ofType<K extends Entry["type"]>(entries: Entry[], type: K): Extract<Entry, { type: K }>[] {
  return entries.filter((entry): entry is Extract<Entry, { type: K }> => entry.type === type);
}

const ledger: Entry[] = [
  { type: "income", amount: 900 },
  { type: "expense", amount: 12, shop: "Kiosk" },
  { type: "expense", amount: 55, shop: "Hardware" },
];

console.log(ofType(ledger, "expense").map((entry) => entry.shop));
console.log(ofType(ledger, "income").length);`,
      compilerResult: `No errors.`,
      output: `[ 'Kiosk', 'Hardware' ]
1`,
      note: `TypeScript 5.5 and newer can infer simple predicates in filter callbacks by themselves. With 5.0, which this site uses, you write the predicate (5.5 is course only, not usable in this site's code).`
    }
  ]
};

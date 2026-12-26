import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Utilities that filter unions`,
  level: `intermediate`,
  paragraphs: [
    `The third family works on unions rather than objects. Exclude removes members, Extract keeps members, and NonNullable removes null and undefined. If you have a union of strings, a union of event objects, or a type that might be null, this is the shelf to look on.`,
    `Exclude and Extract are mirror images. Both walk through the union, ask of each member whether it fits the second type, and either drop it or keep it. NonNullable is the special case that comes up so often it earned a name.`,
    `A frequent mix-up is Exclude versus Omit. Exclude takes members out of a union, Omit takes properties out of an object. The two meet inside the compiler's own library, where Omit is defined with an Exclude over the keys.`
  ],
  analogy: `Sorting post, Exclude is throwing away the adverts, Extract is pulling out the bills. You are always handling whole envelopes. Cutting a page out of one letter would be Omit.`,
  wrongCode: `type Role = "guest" | "editor" | "owner";
type Staff = Exclude<Role, "guest">;

const visitor: Staff = "guest";`,
  compilerError: `index.ts(4,7): error TS2322: Type '"guest"' is not assignable to type 'Staff'.`,
  code: `type Role = "guest" | "editor" | "owner";
type Staff = Exclude<Role, "guest">;

const desks: Record<Staff, string> = { editor: "2nd floor", owner: "corner office" };

function isStaff(role: Role): role is Staff {
  return role !== "guest";
}

for (const role of ["guest", "owner"] as const) {
  console.log(role, isStaff(role) ? desks[role] : "lobby");
}`,
  compilerResult: `No errors.`,
  output: `guest lobby
owner corner office`,
  note: `Exclude feeding a Record is a good pairing: the table covers exactly the roles that need a desk and refuses a row for guests.`,
  mistakes: [
    `Using Exclude<User, "password"> to remove a property. User is not a union containing that string, so you get User back unchanged and no error.`,
    `Expecting Exclude to warn about a member that does not exist. A typo in the second argument is silently ignored.`
  ],
  edgeCases: [
    `On a type that is not a union, Exclude tests the type once and returns either the whole thing or never.`
  ],
  subsections: [
    {
      heading: `4.1 NonNullable after a check`,
      level: `beginner`,
      paragraphs: [
        `Functions that look things up tend to return a value or null. Once you have dealt with the null, the rest of the code wants the clean type, and you may need to write that type down, for instance as the element type of an array you build.`,
        `NonNullable<T> does it without you having to know what T was. Since TypeScript 4.8 its definition is just T & {}, which works because {} accepts everything other than null and undefined.`
      ],
      analogy: `A lost property office logs "umbrella, umbrella, nothing, glove". The shelf behind the counter only ever holds actual objects. Nobody shelves a "nothing".`,
      wrongCode: `type Reading = number | null | undefined;

const clean: NonNullable<Reading>[] = [18, 21];
clean.push(null);`,
      compilerError: `index.ts(4,12): error TS2345: Argument of type 'null' is not assignable to parameter of type 'number'.`,
      code: `type Reading = number | null | undefined;

function present(readings: Reading[]): NonNullable<Reading>[] {
  const kept: NonNullable<Reading>[] = [];
  for (const reading of readings) {
    if (reading !== null && reading !== undefined) {
      kept.push(reading);
    }
  }
  return kept;
}

const temperatures = present([18, null, 0, undefined, 23]);
console.log(temperatures);`,
      compilerResult: `No errors.`,
      output: `[ 18, 0, 23 ]`,
      note: `The zero survived. A plain if (reading) would have thrown it away together with the gaps.`
    },
    {
      heading: `4.2 Extract to find a member by its tag`,
      level: `intermediate`,
      paragraphs: [
        `Extract is at its best with tagged unions. Give it the union and a partial description such as { type: "moved" }, and it returns the full member that fits, payload included. You do not have to give each member its own name.`,
        `Because the result comes from the union, a payload that gains a field gains it in the extracted type as well.`
      ],
      analogy: `"Bring me the folder with the red sticker." You describe one feature and receive the whole folder, whatever is inside.`,
      wrongCode: `type ChessEvent =
  | { type: "moved"; from: string; to: string }
  | { type: "resigned"; by: string };

type Moved = Extract<ChessEvent, { type: "moved" }>;
const move: Moved = { type: "moved", from: "e2" };`,
      compilerError: `index.ts(6,7): error TS2741: Property 'to' is missing in type '{ type: "moved"; from: string; }' but required in type '{ type: "moved"; from: string; to: string; }'.`,
      code: `type ChessEvent =
  | { type: "moved"; from: string; to: string }
  | { type: "resigned"; by: string };

type Moved = Extract<ChessEvent, { type: "moved" }>;

function notation(move: Moved): string {
  return \`\${move.from}-\${move.to}\`;
}

const game: ChessEvent[] = [
  { type: "moved", from: "e2", to: "e4" },
  { type: "resigned", by: "black" },
];

for (const event of game) {
  console.log(event.type === "moved" ? notation(event) : \`\${event.by} resigned\`);
}`,
      compilerResult: `No errors.`,
      output: `e2-e4
black resigned`,
      note: `When the tag does not exist you get never, and the complaint shows up later, where you try to use the type. If an extracted type accepts nothing, check the spelling of the tag.`
    }
  ]
};

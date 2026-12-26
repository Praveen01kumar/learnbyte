import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Choosing, converting and staying consistent`,
  level: `advanced`,
  paragraphs: [
    `A default that holds up well: use interface for object shapes, and type for everything an interface cannot express. The opposite default, type everywhere and interface only when merging or this is needed, is equally defensible, and teams that work a lot with unions tend to like it. The TypeScript documentation itself suggests interface until you need a feature of type.`,
    `What costs time is mixing without a reason. A reader who sees both forms side by side assumes that the difference means something and goes looking for it.`,
    `Performance sometimes enters the discussion. The compiler can cache relations between interfaces well, and it checks an extends clause once. Large intersections have to be combined and compared piece by piece. The TypeScript team's own performance notes recommend interface extends over intersections for that reason. For a project with a few hundred files you will not notice, so do not refactor for speed without measuring.`
  ],
  analogy: `Whether the forks lie left or right in the drawer hardly matters. It matters a great deal that they are in the same place every time you reach for one.`,
  wrongCode: `interface Volunteer {
  name: string;
}
type Volunteer = Volunteer & { shift: string };`,
  compilerError: `index.ts(1,11): error TS2300: Duplicate identifier 'Volunteer'.
index.ts(4,6): error TS2300: Duplicate identifier 'Volunteer'.`,
  code: `interface Volunteer {
  name: string;
  phone: string;
}
interface TeamLead extends Volunteer {
  team: string;
}
type Role = "kitchen" | "door" | "stage";
type Roster = Record<Role, Volunteer[]>;

const lead: TeamLead = { name: "Yuki", phone: "555-0104", team: "stage" };
const roster: Roster = {
  kitchen: [{ name: "Anton", phone: "555-0187" }],
  door: [],
  stage: [lead],
};

for (const [role, people] of Object.entries(roster)) {
  console.log(role.padEnd(8), people.map((person) => person.name).join(", ") || "OPEN");
}`,
  compilerResult: `No errors.`,
  output: `kitchen  Anton
door     OPEN
stage    Yuki`,
  note: `Objects are interfaces here, the set of roles and the computed roster are aliases. Nobody has to think about which keyword to use.`,
  mistakes: [
    `Rewriting a working codebase from one form to the other for taste. The diff is huge, the gain is zero, and the index signature rule may break calls.`,
    `Citing speed as the reason in a project whose type check takes four seconds.`
  ],
  edgeCases: [
    `The lint rule consistent-type-definitions from typescript-eslint enforces either choice for object types, and it can fix most cases automatically.`
  ],
  subsections: [
    {
      heading: `6.1 Converting one form into the other`,
      level: `intermediate`,
      paragraphs: [
        `From interface to alias: add the equals sign and a semicolon at the end, and replace each extends with an intersection. From alias to interface: drop the equals sign, and turn intersections into an extends list. Then compile, because three things can change.`,
        `Merged declarations have to be joined by hand. Overrides that extends would have checked are now silent. And when you go toward interfaces, objects passed to index signatures may start to fail. All three are easy to fix once you expect them.`
      ],
      analogy: `Moving from a paper calendar to a digital one is mostly copying. The appointments you had scribbled on sticky notes are what you forget.`,
      wrongCode: `interface Parcel {
  weight: number;
}
type StampedParcel = Parcel & {
  weight: string;
  stamp: string;
};

const gift: StampedParcel = { weight: "2 kg", stamp: "blue" };`,
      compilerError: `index.ts(9,31): error TS2322: Type 'string' is not assignable to type 'never'.`,
      code: `interface Parcel {
  grams: number;
}
type StampedParcel = Parcel & { stamp: string };
interface StampedParcelToo extends Parcel {
  stamp: string;
}

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? "same" : "differs") : "differs";
const verdict: Same<StampedParcel, StampedParcelToo> = "same";

const gift: StampedParcelToo = { grams: 2000, stamp: "blue" };
const asAlias: StampedParcel = gift;
console.log(verdict, asAlias.stamp, asAlias.grams / 1000);`,
      compilerResult: `No errors.`,
      output: `same blue 2`,
      note: `A small check like Same tells you whether each version is assignable to the other. Delete it after the conversion.`
    },
    {
      heading: `6.2 Deciding for a published package`,
      level: `advanced`,
      paragraphs: [
        `In an application you can change your mind at any time. In a package the choice is part of the API. Turning an exported interface into an alias breaks everybody who augmented it. Turning an alias into an interface can break callers who relied on the implicit index signature.`,
        `Ask for each exported type who creates it and who should be able to extend it. Options that plugins contribute to: interface. Results that you alone construct, especially if they are a union: alias. Props or configuration objects: interface, if you want to stay open.`
      ],
      analogy: `Before publishing the rules of a board game you decide whether house rules are allowed. Afterwards somebody's family tradition depends on it.`,
      wrongCode: `type ExportFormat = "csv" | "json";
interface ExportOptions {
  format: ExportFormat;
}

function exportRows(rows: string[], options: ExportOptions): string {
  return options.format === "csv" ? rows.join(",") : JSON.stringify(rows);
}

exportRows(["fig", "date"], { format: "xml" });`,
      compilerError: `index.ts(10,31): error TS2322: Type '"xml"' is not assignable to type 'ExportFormat'.`,
      code: `interface ExportFormats {
  csv: { separator: string };
  json: { indent: number };
}
type ExportFormat = keyof ExportFormats;
type Exporter<Name extends ExportFormat> = (rows: string[], options: ExportFormats[Name]) => string;

// a plugin adds its own format to the open interface
interface ExportFormats {
  lines: { bullet: string };
}

const exporters: { [Name in ExportFormat]: Exporter<Name> } = {
  csv: (rows, options) => rows.join(options.separator),
  json: (rows, options) => JSON.stringify(rows, null, options.indent),
  lines: (rows, options) => rows.map((row) => options.bullet + row).join(" "),
};

console.log(exporters.csv(["fig", "date"], { separator: ";" }));
console.log(exporters.lines(["fig", "date"], { bullet: "* " }));`,
      compilerResult: `No errors.`,
      output: `fig;date
* fig * date`,
      note: `A union alias cannot be extended by users, an interface with keyof can. This pattern gives you a closed-looking union that is open underneath.`
    }
  ]
};

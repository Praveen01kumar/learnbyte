import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Replacing the type of a property`,
  level: `intermediate`,
  paragraphs: [
    `Sometimes a property should not disappear but have another type. The form holds the year as text. The API sends dates as strings. A test needs a narrower status. Omit the property first and add it back with the type you want.`,
    `Why not simply intersect? Because an intersection never replaces anything. Shift & { id: string } demands an id that is a number and a string at once, and no such value exists. The property becomes never, and the error appears later, at the point where you try to create a value.`,
    `So the recipe has two steps: Omit<Base, "key"> & { key: NewType }. If you need it more than twice, make it a small generic type.`
  ],
  analogy: `To change the lock on a door you take the old one out first. Screwing a second lock on top gives you a door that needs both keys.`,
  wrongCode: `interface Exhibit {
  label: string;
  opened: Date;
}

type ExhibitJson = Exhibit & { opened: string };

const fromApi: ExhibitJson = { label: "Maps", opened: "2024-03-01" };`,
  compilerError: `index.ts(8,47): error TS2322: Type 'string' is not assignable to type 'Date & string'.
  Type 'string' is not assignable to type 'Date'.`,
  code: `interface Exhibit {
  label: string;
  opened: Date;
}

type ExhibitJson = Omit<Exhibit, "opened"> & { opened: string };

function parse(json: ExhibitJson): Exhibit {
  return { ...json, opened: new Date(json.opened) };
}

const maps = parse({ label: "Maps", opened: "2024-03-01T00:00:00Z" });
console.log(maps.label, maps.opened.getUTCFullYear());`,
  compilerResult: `No errors. The spread in parse copies label, and the new opened replaces the text with a Date.`,
  output: `Maps 2024`,
  note: `Error messages tell you which mistake you made. A complaint mentioning two types joined by &, or never, means that you intersected without omitting first.`,
  mistakes: [
    `Intersecting two types with the same property and expecting the second one to win, as it does in an object spread.`,
    `Replacing so many properties that hardly anything of the base is left. Write a separate interface then.`
  ],
  edgeCases: [
    `Omit followed by an intersection prints as a long expression in tooltips. An interface that extends the Omit shows up under its own name.`
  ],
  subsections: [
    {
      heading: `2.1 Interfaces can extend an Omit`,
      level: `intermediate`,
      paragraphs: [
        `An interface may extend any object type whose members are known, and Omit<Base, "key"> is one. That gives you the replacement in a form many teams prefer: a named interface with the changed property spelled out in the body.`,
        `Trying it without Omit fails, and rightly so. An extending interface may only narrow a property, not swap it for something incompatible.`
      ],
      analogy: `A franchise takes over the handbook of the head office without the chapter on opening hours, and writes that chapter itself.`,
      wrongCode: `interface GameSave {
  slot: number;
  level: string;
}

interface CloudSave extends GameSave {
  slot: string;
  region: string;
}`,
      compilerError: `index.ts(6,11): error TS2430: Interface 'CloudSave' incorrectly extends interface 'GameSave'.
  Types of property 'slot' are incompatible.
    Type 'string' is not assignable to type 'number'.`,
      code: `interface GameSave {
  slot: number;
  level: string;
}

interface CloudSave extends Omit<GameSave, "slot"> {
  slot: string;
  region: string;
}

const upload = (save: GameSave, region: string): CloudSave => ({
  ...save,
  slot: \`cloud-\${save.slot}\`,
  region,
});

console.log(upload({ slot: 2, level: "Caves" }, "eu"));`,
      compilerResult: `No errors.`,
      output: `{ slot: 'cloud-2', level: 'Caves', region: 'eu' }`,
      note: `Prefer this form for types that show up in many signatures. The name CloudSave appears in errors, not its construction.`
    },
    {
      heading: `2.2 A generic Replace helper`,
      level: `intermediate`,
      paragraphs: [
        `When replacements become a habit, put the two steps into one alias. The first parameter is the base, the second an object type with the new properties. The keys to omit come from the second one, so you state them only once.`,
        `This version also lets you add properties that the base never had. Whether that is a feature is up to you.`
      ],
      analogy: `A stencil with a movable part: the frame stays, and you slide in whatever letter you need this time.`,
      wrongCode: `type Replace<T, Changes> = Omit<T, keyof Changes> & Changes;

interface Runner {
  bib: number;
  finish: number;
}

type RunnerForm = Replace<Runner, { finish: string }>;
const row: RunnerForm = { bib: 12, finish: 3601 };`,
      compilerError: `index.ts(9,36): error TS2322: Type 'number' is not assignable to type 'string'.`,
      code: `type Replace<T, Changes> = Omit<T, keyof Changes> & Changes;

interface Runner {
  bib: number;
  finish: number;
}

type RunnerForm = Replace<Runner, { finish: string }>;

function submit(form: RunnerForm): Runner {
  const [minutes, seconds] = form.finish.split(":").map(Number);
  return { ...form, finish: minutes * 60 + seconds };
}

console.log(submit({ bib: 12, finish: "58:20" }));`,
      compilerResult: `No errors.`,
      output: `{ bib: 12, finish: 3500 }`,
      note: `Constrain the second parameter with Changes extends Partial<Record<keyof T, unknown>> if a misspelled property in it worries you. An object with no key in common is then rejected.`
    }
  ]
};

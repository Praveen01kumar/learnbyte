import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Take the type of an object`,
  level: `beginner`,
  paragraphs: [
    `The most frequent use: you have a constant and need its type for a parameter, an array or a second object. type Hut = typeof defaultHut does it. The constant serves as an example, and the alias describes everything built after the same pattern.`,
    `It pays off when the value has to exist anyway. Default settings, an empty form, a sample row for tests: they contain all property names, so an interface beside them would only be a copy.`,
    `Mind what the compiler inferred. An empty array becomes never[] when it is a property of an object literal under strict settings, and null stays null. Such fields say nothing about what will be in them later.`
  ],
  analogy: `A tailor lays an existing jacket on the cloth and cuts around it. That works well, as long as the jacket has both sleeves.`,
  wrongCode: `const emptyHut = { name: "", beds: 0, guests: [], warden: null };
type Hut = typeof emptyHut;

const ridge: Hut = { name: "Ridge Hut", beds: 24, guests: ["Mats"], warden: "Ulla" };`,
  compilerError: `index.ts(4,60): error TS2322: Type 'string' is not assignable to type 'never'.
index.ts(4,69): error TS2322: Type 'string' is not assignable to type 'null'.`,
  code: `const emptyHut = {
  name: "",
  beds: 0,
  guests: [] as string[],
  warden: null as string | null,
};
type Hut = typeof emptyHut;

function freeBeds(hut: Hut): number {
  return hut.beds - hut.guests.length;
}

const ridge: Hut = { ...emptyHut, name: "Ridge Hut", beds: 24, guests: ["Mats", "Ida"], warden: "Ulla" };
console.log(ridge.name, freeBeds(ridge), ridge.warden);`,
  compilerResult: `No errors.`,
  output: `Ridge Hut 22 Ulla`,
  note: `Once you need two or more assertions to make the sample value say the right thing, write an interface. The derivation no longer saves anything.`,
  mistakes: [
    `Deriving a type from an object with empty arrays or null and wondering about never.`,
    `Deriving a type from test data. Then the shape of your program depends on what somebody typed into a fixture.`
  ],
  edgeCases: [
    `For a variable with an annotation, typeof returns the annotated type and not the more precise type of the value.`
  ],
  subsections: [
    {
      heading: `2.1 Literals survive with as const`,
      level: `intermediate`,
      paragraphs: [
        `typeof returns what the compiler stored for the variable. In a mutable object, "metric" is stored as string, because the property could be reassigned. The derived type is then string as well.`,
        `as const stops this widening. Strings, numbers and booleans keep their literal types, arrays become readonly tuples. In combination with typeof this gives you unions from tables, without an enum and without repetition.`
      ],
      analogy: `Written in pencil, "metric" just means "some word is here". Written in ink, it means "metric".`,
      wrongCode: `const unitSystems = [
  { code: "metric", distance: "km" },
  { code: "imperial", distance: "mi" },
];
type UnitCode = (typeof unitSystems)[number]["code"];

function useUnits(code: "metric" | "imperial"): string {
  return code;
}
const saved: UnitCode = "metrics";
useUnits(saved);`,
      compilerError: `index.ts(11,10): error TS2345: Argument of type 'string' is not assignable to parameter of type '"metric" | "imperial"'.`,
      code: `const unitSystems = [
  { code: "metric", distance: "km" },
  { code: "imperial", distance: "mi" },
] as const;
type UnitSystem = (typeof unitSystems)[number];
type UnitCode = UnitSystem["code"];

function distanceUnit(code: UnitCode): UnitSystem["distance"] {
  const match = unitSystems.find((system) => system.code === code);
  return match ? match.distance : "km";
}

console.log(distanceUnit("imperial"), distanceUnit("metric"));`,
      compilerResult: `No errors.`,
      output: `mi km`,
      note: `In the wrong version "metrics" is accepted on assignment, and the call after it is what fails. Without the call the typo would have gone unnoticed.`
    },
    {
      heading: `2.2 Check the value and still derive from it`,
      level: `intermediate`,
      paragraphs: [
        `Annotating the constant with a wide type like Record<string, Channel> checks each entry, but typeof then returns that wide type and the names are lost. Leaving out the annotation keeps the names, but nothing checks the entries.`,
        `satisfies, new in 4.9, does both. The value is checked against the type, while the variable keeps its inferred one. After that keyof typeof gives you the exact names.`
      ],
      analogy: `An inspector compares the lift with the regulations and signs. The lift remains this lift with its six floors, it does not turn into "a lift in general".`,
      wrongCode: `type Channel = { minutes: number; live: boolean };

const schedule: Record<string, Channel> = {
  news: { minutes: 15, live: true },
  gardening: { minutes: 40, live: false },
};

type ShowName = keyof typeof schedule;
const tonight: ShowName = "gardning";
const missing: "news" | "gardening" = tonight;`,
      compilerError: `index.ts(10,7): error TS2322: Type 'string' is not assignable to type '"news" | "gardening"'.`,
      code: `type Channel = { minutes: number; live: boolean };

const schedule = {
  news: { minutes: 15, live: true },
  gardening: { minutes: 40, live: false },
} satisfies Record<string, Channel>;

type ShowName = keyof typeof schedule;

function announce(show: ShowName): string {
  const { minutes, live } = schedule[show];
  return \`\${show}: \${minutes} min\${live ? ", live" : ""}\`;
}

console.log(announce("news"));
console.log(announce("gardening"));`,
      compilerResult: `No errors.`,
      output: `news: 15 min, live
gardening: 40 min`,
      note: `as const satisfies Record<string, Channel> is allowed too and additionally keeps the literal values.`
    }
  ]
};

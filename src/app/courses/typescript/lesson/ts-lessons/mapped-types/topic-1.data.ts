import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A loop over keys`,
  level: `beginner`,
  paragraphs: [
    `The form is { [K in Keys]: Type }. Keys is a union, usually keyof Something. K takes each member of that union in turn, and for each one the compiler creates a property with that name and with the type on the right. K is a type parameter that exists only inside the braces.`,
    `It looks like an index signature, and the difference is worth getting straight. An index signature, [name: string]: boolean, allows any number of unknown names. A mapped type over a union produces a fixed set of known properties, each of them required unless you say otherwise.`,
    `Mapped types can only be written in a type alias or inline, never as part of an interface body. Once the alias exists, an interface may extend it.`
  ],
  analogy: `A teacher prints the class list with an empty box behind each name. Nobody types the names again for the attendance sheet, and a new pupil shows up on the next printout.`,
  wrongCode: `interface GymAreas {
  pool: string;
  sauna: string;
  climbingWall: string;
}

type Access = { [Area in keyof GymAreas]: boolean };

const dayPass: Access = { pool: true, sauna: false };`,
  compilerError: `index.ts(9,7): error TS2741: Property 'climbingWall' is missing in type '{ pool: true; sauna: false; }' but required in type 'Access'.`,
  code: `interface GymAreas {
  pool: string;
  sauna: string;
  climbingWall: string;
}

type Access = { [Area in keyof GymAreas]: boolean };

const dayPass: Access = { pool: true, sauna: false, climbingWall: true };

const open = Object.entries(dayPass).filter(([, allowed]) => allowed);
console.log(open.map(([area]) => area));`,
  compilerResult: `No errors.`,
  output: `[ 'pool', 'climbingWall' ]`,
  note: `You may call the loop variable anything. K is a habit, Area says more.`,
  mistakes: [
    `Adding extra properties next to the mapped part. That is error TS7061. Intersect the mapped type with another object type instead.`,
    `Mixing up in and extends. Inside the brackets of a mapped type it is always in.`
  ],
  edgeCases: [
    `A mapped type over never gives an empty object type, and one over plain string gives an index signature.`
  ],
  subsections: [
    {
      heading: `1.1 Looping over a union you wrote yourself`,
      level: `beginner`,
      paragraphs: [
        `Keys do not have to come from an object. Any union of string, number or symbol literals works, and Record in the standard library is just such a mapped type with a name. Use Record when all properties have the same type, and write the mapped type out when the property type depends on the key.`,
        `The practical gain is completeness. The compiler knows each member of the union has to be there, so a forgotten one is an error at the object and not a surprise at runtime.`
      ],
      analogy: `A weekly pill box has seven compartments because the week has seven days. An empty slot is visible at a glance.`,
      wrongCode: `type Shift = "early" | "late" | "night";
type Roster = { [S in Shift]: string[] };

const monday: Roster = { early: ["Dina"], late: ["Piotr", "Sam"] };`,
      compilerError: `index.ts(4,7): error TS2741: Property 'night' is missing in type '{ early: string[]; late: string[]; }' but required in type 'Roster'.`,
      code: `type Shift = "early" | "late" | "night";
type Roster = { [S in Shift]: string[] };

const monday: Roster = { early: ["Dina"], late: ["Piotr", "Sam"], night: [] };

function headcount(roster: Roster): number {
  return roster.early.length + roster.late.length + roster.night.length;
}

console.log(headcount(monday));`,
      compilerResult: `No errors.`,
      output: `3`,
      note: `An empty array is a decision, a missing key is an accident. The mapped type lets you tell them apart.`
    },
    {
      heading: `1.2 Using the key on the right-hand side`,
      level: `intermediate`,
      paragraphs: [
        `The loop variable is available in the property type as well. T[K] is the type the original has under that key, and once you have it you can wrap it: a function that takes it, an array of it, an object that describes it.`,
        `This is the step where a mapped type becomes better than Record. Each property receives its own type, and callbacks get correctly typed parameters without annotations.`
      ],
      analogy: `A repair shop writes a different checklist for each part of the bicycle. The sheets have the same layout, but the one for the brakes talks about brakes.`,
      wrongCode: `interface Song {
  title: string;
  seconds: number;
}

type Comparers<T> = { [K in keyof T]: (a: T[K], b: T[K]) => number };

const by: Comparers<Song> = {
  title: (a, b) => a - b,
  seconds: (a, b) => a - b,
};`,
      compilerError: `index.ts(9,20): error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.
index.ts(9,24): error TS2363: The right-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.`,
      code: `interface Song {
  title: string;
  seconds: number;
}

type Comparers<T> = { [K in keyof T]: (a: T[K], b: T[K]) => number };

const by: Comparers<Song> = {
  title: (a, b) => a.localeCompare(b, "en"),
  seconds: (a, b) => a - b,
};

const songs: Song[] = [{ title: "Undertow", seconds: 201 }, { title: "Amber", seconds: 248 }];
console.log([...songs].sort((x, y) => by.title(x.title, y.title))[0].title);
console.log([...songs].sort((x, y) => by.seconds(x.seconds, y.seconds))[0].title);`,
      compilerResult: `No errors.`,
      output: `Amber
Undertow`,
      note: `a and b have no annotations, and still the compiler knows that subtracting titles makes no sense.`
    }
  ]
};

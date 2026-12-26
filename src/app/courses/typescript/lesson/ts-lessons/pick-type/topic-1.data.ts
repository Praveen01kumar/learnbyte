import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Keeping only the fields you name`,
  level: `beginner`,
  paragraphs: [
    `Pick takes an object type and a union of its keys. The result has those properties and nothing else. The value types are copied from the original, so when distanceKm changes from number to a branded unit next year, the picked type changes along with it.`,
    `Read Pick<Trail, "name"> as "the name part of a Trail". It is a type in its own right. You can use it in parameters, variables, arrays and class fields, and give it an alias if the same selection appears more than once.`,
    `A full Trail can be passed wherever a picked one is expected. It has all the required properties, and additional ones do not disturb structural typing.`
  ],
  analogy: `At a buffet you walk past thirty dishes with a small plate. What ends up on the plate is a selection, and it is the same food as on the table.`,
  wrongCode: `interface Trail {
  name: string;
  distanceKm: number;
  surface: "gravel" | "rock" | "forest";
}

type SignText = Pick<Trail, "name" | "distanceKm">;

const sign: SignText = { name: "Ridge loop" };`,
  compilerError: `index.ts(9,7): error TS2741: Property 'distanceKm' is missing in type '{ name: string; }' but required in type 'SignText'.`,
  code: `interface Trail {
  name: string;
  distanceKm: number;
  surface: "gravel" | "rock" | "forest";
}

type SignText = Pick<Trail, "name" | "distanceKm">;

function signpost(trail: SignText): string {
  return \`\${trail.name} \${trail.distanceKm.toFixed(1)} km\`;
}

const ridge: Trail = { name: "Ridge loop", distanceKm: 7, surface: "rock" };
console.log(signpost(ridge));
console.log(signpost({ name: "Lake path", distanceKm: 2.25 }));`,
  compilerResult: `No errors. signpost accepts the complete trail and the small literal alike.`,
  output: `Ridge loop 7.0 km
Lake path 2.3 km`,
  note: `The keys form a union, so they are separated by a vertical bar. Read it as "these keys", even though the bar usually means "or".`,
  mistakes: [
    `Writing Pick<Trail, "name", "distanceKm">. There are exactly two type arguments, and the second one is a union.`,
    `Declaring a new interface with copied fields because the function only needs two of them. The copies drift.`
  ],
  edgeCases: [
    `Pick<Trail, never> is an empty object type, and Pick<Trail, keyof Trail> has the same members as Trail.`
  ],
  subsections: [
    {
      heading: `1.1 Misspelled keys are errors`,
      level: `beginner`,
      paragraphs: [
        `The second parameter of Pick is constrained to the keys of the first. Name a property that does not exist and you get TS2344 on that very line. Rename a field in the base type, and each Pick that mentions the old name is reported.`,
        `Omit does not do this, and it is one of the best reasons to prefer Pick when both would work.`
      ],
      analogy: `Order dish number 47 from a menu that ends at 40, and the waiter will tell you at once. Say "without dish 47" and they will just nod.`,
      wrongCode: `interface Container {
  code: string;
  grossKg: number;
}

type Label = Pick<Container, "code" | "grosKg">;`,
      compilerError: `index.ts(6,30): error TS2344: Type '"code" | "grosKg"' does not satisfy the constraint 'keyof Container'.
  Type '"grosKg"' is not assignable to type 'keyof Container'. Did you mean '"grossKg"'?`,
      code: `interface Container {
  code: string;
  grossKg: number;
  sealed: boolean;
}

type Label = Pick<Container, "code" | "grossKg">;

const labels: Label[] = [
  { code: "MSKU-1", grossKg: 18200 },
  { code: "TGHU-4", grossKg: 9400 },
];

const heaviest = labels.reduce((a, b) => (a.grossKg > b.grossKg ? a : b));
console.log(heaviest.code);`,
      compilerResult: `No errors.`,
      output: `MSKU-1`,
      note: `In the editor, open the quotes in the second argument and press Ctrl+Space. The available keys are listed for you.`
    },
    {
      heading: `1.2 Optional and readonly come along`,
      level: `beginner`,
      paragraphs: [
        `A picked property keeps its question mark and its readonly. Many people expect a clean copy with plain required fields and are puzzled by a possibly undefined error. The base type said optional, so the selection says optional.`,
        `To change that, wrap the Pick in another utility. Required<Pick<Film, "tagline">> insists on the value.`
      ],
      analogy: `If you borrow three books from a library, a reference copy marked "do not write in here" keeps that sticker at home as well.`,
      wrongCode: `interface Film {
  readonly imdbId: string;
  title: string;
  tagline?: string;
}

type Poster = Pick<Film, "title" | "tagline">;

const shout = (poster: Poster): string => poster.tagline.toUpperCase();`,
      compilerError: `index.ts(9,43): error TS18048: 'poster.tagline' is possibly 'undefined'.`,
      code: `interface Film {
  readonly imdbId: string;
  title: string;
  tagline?: string;
}

type Poster = Pick<Film, "title" | "tagline">;
type CampaignPoster = Required<Poster>;

const quiet = (poster: Poster): string => \`\${poster.title} \${poster.tagline ?? ""}\`.trim();
const loud = (poster: CampaignPoster): string => \`\${poster.title}: \${poster.tagline.toUpperCase()}\`;

console.log(quiet({ title: "Saltwater" }));
console.log(loud({ title: "Saltwater", tagline: "Nobody swims home" }));`,
      compilerResult: `No errors.`,
      output: `Saltwater
Saltwater: NOBODY SWIMS HOME`,
      note: `The same goes for readonly. A picked imdbId could not be reassigned either.`
    }
  ]
};

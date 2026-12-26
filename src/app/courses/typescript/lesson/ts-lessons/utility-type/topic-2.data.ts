import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Utilities that change property modifiers`,
  level: `beginner`,
  paragraphs: [
    `The first family keeps the property list exactly as it is and changes only the modifiers in front of it. Partial makes every property optional. Required does the opposite and removes the question marks. Readonly puts readonly on each property.`,
    `Reach for them when the question is "how strict should this same object be at this point in the program?" An object under construction is looser than a finished one. A finished one that you pass around should be harder to change by accident. Those are the same fields at different stages of life.`,
    `Internally each is one mapped type over keyof T. Because the mapping runs directly over the keys of T, modifiers that are already there survive unless the utility changes them. Partial of a type with a readonly id gives you an optional, still readonly id.`
  ],
  analogy: `A rental contract is first a draft with blanks, then a completed form, then a signed copy in a plastic sleeve. Same clauses throughout. What changes is whether blanks are allowed and whether you may still write on it.`,
  wrongCode: `interface Lease {
  readonly unit: string;
  months: number;
  deposit?: number;
}

function sign(lease: Required<Lease>): string {
  return \`\${lease.unit}: \${lease.deposit}\`;
}

sign({ unit: "4B", months: 12 });`,
  compilerError: `index.ts(11,6): error TS2345: Argument of type '{ unit: string; months: number; }' is not assignable to parameter of type 'Required<Lease>'.
  Property 'deposit' is missing in type '{ unit: string; months: number; }' but required in type 'Required<Lease>'.`,
  code: `interface Lease {
  readonly unit: string;
  months: number;
  deposit?: number;
}

function complete(draft: Lease): Required<Lease> {
  return { ...draft, deposit: draft.deposit ?? 500 };
}

function total(lease: Required<Lease>, rent: number): number {
  return lease.months * rent + lease.deposit;
}

const ready = complete({ unit: "4B", months: 12 });
console.log(ready);
console.log(total(ready, 700));`,
  compilerResult: `No errors.`,
  output: `{ unit: '4B', months: 12, deposit: 500 }
8900`,
  note: `Required in a parameter is a promise from the caller. It moves the ?? fallback to one function instead of repeating it wherever deposit is read.`,
  mistakes: [
    `Using Partial for data that is loaded later. Every read then needs an undefined check forever, long after loading finished.`,
    `Believing Readonly protects an object at runtime. It is a compile-time rule. Object.freeze is the thing that acts while the program runs.`
  ],
  edgeCases: [
    `All three are shallow. Properties of nested objects keep whatever modifiers they had.`
  ],
  subsections: [
    {
      heading: `2.1 Partial for changes, Required for finished objects`,
      level: `beginner`,
      paragraphs: [
        `Partial and Required are a pair, and the direction tells you which one belongs. Input flowing in from a caller who only cares about two settings is Partial. The object your own code works with after defaults were applied is Required.`,
        `Put both in the signature of one function and it documents itself: loose thing in, strict thing out.`
      ],
      analogy: `When you order a sandwich you mention only what you want different. The kitchen ticket lists every ingredient, because the cook should not have to guess.`,
      wrongCode: `interface PrintOptions {
  copies?: number;
  duplex?: boolean;
}

function startPrint(options: PrintOptions): number {
  return options.copies * 2;
}`,
      compilerError: `index.ts(7,10): error TS18048: 'options.copies' is possibly 'undefined'.`,
      code: `interface PrintOptions {
  copies?: number;
  duplex?: boolean;
}

const defaults: Required<PrintOptions> = { copies: 1, duplex: true };

function resolve(options: PrintOptions): Required<PrintOptions> {
  return { ...defaults, ...options };
}

function sheets(options: PrintOptions, pages: number): number {
  const { copies, duplex } = resolve(options);
  return copies * (duplex ? Math.ceil(pages / 2) : pages);
}

console.log(sheets({}, 7));
console.log(sheets({ copies: 3, duplex: false }, 7));`,
      compilerResult: `No errors.`,
      output: `4
21`,
      note: `An explicit copies: undefined would overwrite the default in the spread, and by default the compiler lets it through. The option exactOptionalPropertyTypes closes that hole.`
    },
    {
      heading: `2.2 Readonly stops at the first level`,
      level: `intermediate`,
      paragraphs: [
        `Readonly<T> marks the properties of T, not the properties of the objects inside it. For a flat object that is all you need. For an object holding an array it means you cannot replace the array, yet you can still push to it.`,
        `Fixing it in the source type is usually easiest: declare the array as readonly string[] from the start. A recursive version is possible too, and the lesson on creating types from utility types builds one.`
      ],
      analogy: `A locked display cabinet keeps visitors from swapping the exhibits. If one exhibit is an open box of marbles and there is a gap in the glass, marbles can still go missing.`,
      wrongCode: `interface Playlist {
  name: string;
  tracks: string[];
}

const party: Readonly<Playlist> = { name: "Party", tracks: ["Low Tide"] };
party.tracks.push("Uninvited");
party.name = "After party";`,
      compilerError: `index.ts(8,7): error TS2540: Cannot assign to 'name' because it is a read-only property.`,
      code: `interface Setlist {
  venue: string;
  songs: readonly string[];
}

const tonight: Readonly<Setlist> = { venue: "Dock 9", songs: ["Rust", "Lanterns"] };

function withEncore(list: Readonly<Setlist>, song: string): Setlist {
  return { ...list, songs: [...list.songs, song] };
}

console.log(withEncore(tonight, "Home").songs.length);
console.log(tonight.songs.length);`,
      compilerResult: `No errors.`,
      output: `3
2`,
      note: `Only one error is reported for the playlist, on the name. The push line compiled without complaint, and that is the point of this example.`
    }
  ]
};

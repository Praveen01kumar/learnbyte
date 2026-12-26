import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Short operators for absent values`,
  level: `intermediate`,
  paragraphs: [
    `Three operators do most of the daily work. Optional chaining, ?., stops and yields undefined when the thing on its left is null or undefined. Nullish coalescing, ??, supplies a fallback for those same two values. The assignment form ??= fills a variable or property only when it is empty.`,
    `In type terms, a?.b has the type of b with undefined added when a may be absent, and x ?? y has the non-null part of x joined with the type of y. You can read an expression from left to right and predict the result without running anything.`,
    `Short does not mean free, however. Each ?. passes the question of absence on to whoever uses the result. Three links in a chain can be undefined for three different reasons, and at the end you cannot tell which one it was.`
  ],
  analogy: `Following directions: "if there is a bridge, cross it, and if there is a kiosk, buy a map there". Arriving without a map tells you nothing about whether the bridge or the kiosk was missing.`,
  wrongCode: `interface Booking {
  guest?: { address?: { city: string } };
}

function cityOf(booking: Booking): string {
  return booking.guest?.address?.city;
}`,
  compilerError: `index.ts(6,3): error TS2322: Type 'string | undefined' is not assignable to type 'string'.
  Type 'undefined' is not assignable to type 'string'.`,
  code: `interface Booking {
  guest?: { address?: { city: string } };
}

function cityOf(booking: Booking): string {
  return booking.guest?.address?.city ?? "city unknown";
}

console.log(cityOf({ guest: { address: { city: "Lyon" } } }));
console.log(cityOf({ guest: {} }));
console.log(cityOf({}));`,
  compilerResult: `No errors.`,
  output: `Lyon
city unknown
city unknown`,
  note: `When any link in the chain is absent, evaluation stops there. Function calls further to the right are not made either.`,
  mistakes: [
    `Sprinkling ?. over values which can never be absent. It hides wrong assumptions, and readers start to believe the value is optional.`,
    `Using || for a fallback out of habit. It replaces 0, false and the empty string as well.`
  ],
  edgeCases: [
    `Mixing ?? with || or && without parentheses is a syntax error in JavaScript, not a style complaint.`
  ],
  subsections: [
    {
      heading: `3.1 ?? against || on settings`,
      level: `beginner`,
      paragraphs: [
        `The difference between the two only shows with falsy values, which is why it survives testing. A volume of 0, an empty prefix, a switch set to false: each is a legal choice made by a user, and || throws it away.`,
        `Use ?? whenever the question is "was this provided?". Keep || for logic with booleans.`
      ],
      analogy: `You ask for no sugar. A waiter using || brings the standard two spoons, because "none" sounded like "no answer".`,
      wrongCode: `interface Player {
  volume?: number;
}

const muted: Player = { volume: 0 };
const level: number = muted.volume || 50;
console.log(\`playing at \${level}\`);`,
      compilerError: `No compiler error. At runtime:
playing at 50`,
      code: `interface PlayerOptions {
  volume?: number;
  subtitles?: boolean;
}

function start(options: PlayerOptions): string {
  const volume = options.volume ?? 50;
  const subtitles = options.subtitles ?? true;
  return \`volume \${volume}, subtitles \${subtitles ? "on" : "off"}\`;
}

console.log(start({ volume: 0, subtitles: false }));
console.log(start({}));`,
      compilerResult: `No errors.`,
      output: `volume 0, subtitles off
volume 50, subtitles on`,
      note: `A default parameter value reacts to undefined only. Passing null keeps null, while ?? would replace it.`
    },
    {
      heading: `3.2 Calling what may not be there`,
      level: `intermediate`,
      paragraphs: [
        `Optional chaining also works on calls and on brackets. handler?.(event) calls the handler if there is one. list?.[0] reads the first entry if there is a list. Without it the compiler reports TS2722 for the call, since you may be calling undefined.`,
        `Together with ??= you can fill caches and grouped lists in a line. The compiler knows that after the assignment the property is set.`
      ],
      analogy: `Ring the bell if the door has one. If it does not, you have not broken anything, you simply carry on.`,
      wrongCode: `interface Upload {
  onDone?: (bytes: number) => void;
}

function finish(upload: Upload): void {
  upload.onDone(2048);
}`,
      compilerError: `index.ts(6,3): error TS2722: Cannot invoke an object which is possibly 'undefined'.`,
      code: `interface Upload {
  file: string;
  onDone?: (bytes: number) => void;
}

function finish(upload: Upload, bytes: number): void {
  upload.onDone?.(bytes);
  console.log(\`\${upload.file} finished\`);
}

finish({ file: "map.png", onDone: (bytes) => console.log(\`\${bytes} bytes sent\`) }, 2048);
finish({ file: "notes.txt" }, 90);

const byFolder: Record<string, string[] | undefined> = {};
(byFolder["img"] ??= []).push("map.png");
(byFolder["img"] ??= []).push("logo.png");
console.log(byFolder["img"]?.length);`,
      compilerResult: `No errors.`,
      output: `2048 bytes sent
map.png finished
notes.txt finished
2`,
      note: `handler?.() guards against null and undefined only. If the property holds a string, the call still throws.`
    }
  ]
};

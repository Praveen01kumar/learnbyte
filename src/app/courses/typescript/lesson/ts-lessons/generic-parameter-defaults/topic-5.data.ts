import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Growing a type without breaking its users`,
  level: `intermediate`,
  paragraphs: [
    `A published type is used in places you do not know. If you add a type parameter to it, every annotation without this argument is an error. With a default it is not: old code goes on compiling and gets the behaviour it had before.`,
    `That is the most important professional use of defaults. The recipe has two steps. Turn the fixed type of a member into a parameter, and set the default to exactly the type that was there before. Existing users notice nothing, new ones have an option.`,
    `The same applies to a type that has not been generic at all so far. interface Transcript becomes interface Transcript<Speaker = string>, and all files that mention Transcript remain valid.`
  ],
  analogy: `A house gets a second entrance. Anyone who has always used the front door can continue to do so with the same key. It would be different if the front door had been moved to the back.`,
  wrongCode: `// file: transcript.ts
export interface Transcript<Speaker> {
  lines: { speaker: Speaker; text: string }[];
}
// file: index.ts
import type { Transcript } from "./transcript.js";

const interview: Transcript = { lines: [{ speaker: "Ilse", text: "Good evening" }] };`,
  compilerError: `index.ts(3,18): error TS2314: Generic type 'Transcript<Speaker>' requires 1 type argument(s).`,
  code: `// file: transcript.ts
export interface Transcript<Speaker = string> {
  lines: { speaker: Speaker; text: string }[];
}
// file: index.ts
import type { Transcript } from "./transcript.js";

const interview: Transcript = { lines: [{ speaker: "Ilse", text: "Good evening" }] };
const debate: Transcript<{ name: string; party: string }> = {
  lines: [{ speaker: { name: "Omar", party: "Harbour List" }, text: "I disagree" }],
};

console.log(interview.lines[0].speaker.toUpperCase());
console.log(debate.lines[0].speaker.party);`,
  compilerResult: `No errors.`,
  output: `ILSE
Harbour List`,
  note: `The first file shows the breaking version, the second the compatible one. The only difference is = string.`,
  mistakes: [
    `Setting the default to something "better" than the previous type. Then old annotations change their meaning without anyone touching them.`,
    `Removing or tightening a default later. Both are breaking changes, just like adding a required parameter.`
  ],
  edgeCases: [
    `Adding a type parameter with default to a function can still break callers who write their type arguments explicitly, if you insert it anywhere but at the end.`
  ],
  subsections: [
    {
      heading: `5.1 Names for frequent combinations`,
      level: `intermediate`,
      paragraphs: [
        `A default covers one common case. If there are several, use aliases. type VideoTrack = Track<VideoMeta, "h264"> is easier to search for and speaks for itself, and it can be documented.`,
        `Both can be combined: the type keeps its default for the simplest use, and next to it there are named variants.`
      ],
      analogy: `"The usual" works in a bar for one drink per guest. If you alternate between three, you had better learn their names.`,
      wrongCode: `interface Stream<Meta = { seconds: number }, Kind extends "audio" | "video" = "audio"> {
  kind: Kind;
  meta: Meta;
}

const trailer: Stream<"video"> = { kind: "video", meta: { seconds: 40 } };`,
      compilerError: `index.ts(6,36): error TS2322: Type '"video"' is not assignable to type '"audio"'.
index.ts(6,51): error TS2322: Type '{ seconds: number; }' is not assignable to type '"video"'.`,
      code: `interface Stream<Meta = { seconds: number }, Kind extends "audio" | "video" = "audio"> {
  kind: Kind;
  meta: Meta;
}

type VideoStream = Stream<{ seconds: number; height: number }, "video">;

const episode: Stream = { kind: "audio", meta: { seconds: 1804 } };
const trailer: VideoStream = { kind: "video", meta: { seconds: 40, height: 1080 } };

for (const { kind, meta } of [episode, trailer]) {
  console.log(kind, meta.seconds, "height" in meta ? \`\${meta.height}p\` : "no picture");
}`,
      compilerResult: `No errors.`,
      output: `audio 1804 no picture
video 40 1080p`,
      note: `In the first version "video" ended up in the position of Meta. Arguments are matched by position only, a mix-up like this is typical of types with two defaults.`
    },
    {
      heading: `5.2 Defaults and merged interfaces`,
      level: `advanced`,
      paragraphs: [
        `Interfaces with the same name are merged, and this is how libraries let you add members. All declarations must have identical type parameters: the same names, the same constraints, the same defaults. If one deviates, you get TS2428 at all of them.`,
        `If you want to extend a generic interface of a library, copy its parameter list exactly from the declaration file, even if you do not use the parameter. After an update of the library this is the first place to check.`
      ],
      analogy: `Two pages of a contract must name the same parties. If page two suddenly has a different buyer, the notary sends both pages back.`,
      wrongCode: `interface PlayerOptions<Theme = "light"> {
  theme: Theme;
}
interface PlayerOptions<Theme = "dark"> {
  autoplay: boolean;
}`,
      compilerError: `index.ts(1,11): error TS2428: All declarations of 'PlayerOptions' must have identical type parameters.
index.ts(4,11): error TS2428: All declarations of 'PlayerOptions' must have identical type parameters.`,
      code: `interface PlayerOptions<Theme = "light"> {
  theme: Theme;
}
interface PlayerOptions<Theme = "light"> {
  autoplay: boolean;
  onThemeChange?: (theme: Theme) => void;
}

const embedded: PlayerOptions = { theme: "light", autoplay: false };
const kiosk: PlayerOptions<"light" | "contrast"> = {
  theme: "contrast",
  autoplay: true,
  onThemeChange: (theme) => console.log("switched to", theme),
};

kiosk.onThemeChange?.("light");
console.log(embedded.theme, embedded.autoplay, kiosk.theme);`,
      compilerResult: `No errors.`,
      output: `switched to light
light false contrast`,
      note: `Aliases cannot be merged at all. If others are supposed to extend your options, that is a reason for an interface.`
    }
  ]
};

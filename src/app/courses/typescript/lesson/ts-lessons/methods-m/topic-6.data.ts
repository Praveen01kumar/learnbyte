import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Method shorthand and function properties`,
  level: `advanced`,
  paragraphs: [
    `An interface can describe a function member in two ways. The method form is play(track: Track): void. The property form is play: (track: Track) => void. Both are called the same way, and both accept methods and arrow functions as an implementation. They differ in how strictly the parameters are compared.`,
    `With strictFunctionTypes, part of strict since version 2.6, function properties are compared contravariantly. A handler that only copes with a subtype is rejected, since it may be handed something else. Members written in the method form are exempt. They are compared bivariantly, which means a parameter type is accepted if it is wider or narrower.`,
    `So one small difference in syntax decides whether the compiler finds a real bug. For callbacks and handlers in your own interfaces, the property form is the safer one.`
  ],
  analogy: `A contract says "will repair any vehicle". Under the strict reading, a bicycle mechanic may not sign it. Under the relaxed reading he may, and you find out when the lorry arrives.`,
  wrongCode: `interface Track { title: string }
interface LiveTrack extends Track { venue: string }

interface Player {
  onPlay: (track: Track) => void;
}

const liveOnly: Player = {
  onPlay: (track: LiveTrack) => console.log(track.venue.toUpperCase()),
};`,
  compilerError: `index.ts(9,3): error TS2322: Type '(track: LiveTrack) => void' is not assignable to type '(track: Track) => void'.
  Types of parameters 'track' and 'track' are incompatible.
    Property 'venue' is missing in type 'Track' but required in type 'LiveTrack'.`,
  code: `interface Track { title: string }
interface LiveTrack extends Track { venue: string }

interface LoosePlayer {
  onPlay(track: Track): void;
}

const accepted: LoosePlayer = {
  onPlay(track: LiveTrack) {
    console.log(track.title, "at", track.venue?.toUpperCase());
  },
};

accepted.onPlay({ title: "Anchor" });`,
  compilerResult: `No errors. The method form lets the narrower parameter through, and the venue is missing at runtime.`,
  output: `Anchor at undefined`,
  note: `Only the optional chain in the example saves it from a crash. The type of venue claims it is always there.`,
  mistakes: [
    `Switching between the two forms because of looks. In interfaces the choice changes what is checked.`,
    `Turning off strictFunctionTypes to silence one error. Fix the handler, or narrow the type inside it.`
  ],
  edgeCases: [
    `An overloaded function can be written as repeated method signatures or as an object type with several call signatures, but not as one arrow type.`
  ],
  subsections: [
    {
      heading: `6.1 Why arrays rely on the loose rule`,
      level: `advanced`,
      paragraphs: [
        `You can pass a LiveTrack[] where a Track[] is expected. That is convenient and everybody does it. Strictly speaking it is unsound, since the function could push an ordinary track into your live list.`,
        `It works because push and the other members of Array are declared as methods. With the strict comparison, the parameter of push would forbid the assignment. The designers preferred convenience for arrays. You can restore safety with readonly parameters, because ReadonlyArray has no method that writes.`
      ],
      analogy: `You lend a friend your box of vinyl records, to be used as a box of music. He tidies up and adds a cassette. For him it was all music.`,
      wrongCode: `interface Program { title: string }
interface Podcast extends Program { episodes: number }

function addFiller(list: Program[]): void {
  list.push({ title: "Test tone" });
}

const podcasts: Podcast[] = [{ title: "Deep Water", episodes: 12 }];
addFiller(podcasts);
console.log(podcasts.map((podcast) => podcast.episodes.toFixed(0)).join());`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'toFixed')`,
      code: `interface Program { title: string }
interface Podcast extends Program { episodes: number }

function withFiller(list: readonly Program[]): Program[] {
  return [...list, { title: "Test tone" }];
}

const podcasts: Podcast[] = [{ title: "Deep Water", episodes: 12 }];
const evening = withFiller(podcasts);

console.log(evening.map((program) => program.title).join(", "));
console.log(podcasts.length);`,
      compilerResult: `No errors.`,
      output: `Deep Water, Test tone
1`,
      note: `Marking array parameters as readonly costs one word. It documents the function and closes this hole.`
    },
    {
      heading: `6.2 Adding a method to a built-in type`,
      level: `advanced`,
      paragraphs: [
        `Interfaces merge, and String, Array and the rest are interfaces. You can therefore declare an additional method inside declare global. The declaration alone produces no code. You also have to put a function on the prototype, or every call fails at runtime.`,
        `Libraries should not do this, as two packages may choose the same name. In an application a standalone function is almost always better. Seeing how it works still helps, since you will meet it in older codebases.`
      ],
      analogy: `Writing "sauna" into the hotel brochure makes guests ask for it. Building one is a separate job, and somebody has to do it before they arrive.`,
      wrongCode: `declare global {
  interface String {
    initials(): string;
  }
}

console.log("Nora Lind".initials());

export {};`,
      compilerError: `No compiler error. At runtime:
TypeError: "Nora Lind".initials is not a function`,
      code: `declare global {
  interface String {
    initials(): string;
  }
}

Object.defineProperty(String.prototype, "initials", {
  value(this: string): string {
    return this.split(" ").map((word) => word.charAt(0)).join("");
  },
});

const initialsOf = (name: string): string => name.split(" ").map((word) => word.charAt(0)).join("");

console.log("Nora Lind".initials(), initialsOf("Omar Haddad"));

export {};`,
      compilerResult: `No errors.`,
      output: `NL OH`,
      note: `defineProperty keeps the new method out of for...in loops. The plain function on the last lines does the same work without touching anything global.`
    }
  ]
};

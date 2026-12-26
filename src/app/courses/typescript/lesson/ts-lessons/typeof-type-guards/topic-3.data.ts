import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. The object trap: null, arrays and dates`,
  level: `intermediate`,
  paragraphs: [
    `"object" is the answer that needs a second question. For historical reasons typeof null returns "object", and changing it now would break websites, so it stays. TypeScript knows: after typeof value === "object" the null member of a union is still there.`,
    `Arrays, dates, maps and your own classes all land in the same bucket. When a union contains more than one of them, typeof removes the primitives and you continue with Array.isArray, instanceof or a property check.`,
    `A practical order is: strings and numbers first, then null, then arrays, then whatever plain object remains. Each step makes the next one simpler.`
  ],
  analogy: `A cloakroom sorts items into "clothes" and "other". Umbrellas, helmets and empty hangers all end up under "other". If you reach in and expect an umbrella, you may be holding a hanger.`,
  wrongCode: `interface Venue {
  name: string;
}

function venueName(venue: Venue | string | null): string {
  if (typeof venue === "object") {
    return venue.name;
  }
  return venue;
}`,
  compilerError: `index.ts(7,12): error TS18047: 'venue' is possibly 'null'.`,
  code: `interface Venue {
  name: string;
}

function venueName(venue: Venue | string | null): string {
  if (typeof venue === "object" && venue !== null) {
    return venue.name;
  }
  return venue ?? "to be announced";
}

console.log(venueName({ name: "Old Mill" }));
console.log(venueName("Garden stage"));
console.log(venueName(null));`,
  compilerResult: `No errors.`,
  output: `Old Mill
Garden stage
to be announced`,
  note: `Without strictNullChecks the wrong version compiles and throws on the first null. If a project of yours accepts it, look at the tsconfig.`,
  mistakes: [
    `Using typeof value === "object" as an "is it a plain object" test. It says yes to null, arrays, dates and maps.`,
    `Checking for null after reading a property. The read has already thrown by then.`
  ],
  edgeCases: [
    `Wrapper objects made with new String("x") answer "object", not "string". You will hardly meet them, provided nobody writes new String.`
  ],
  subsections: [
    {
      heading: `3.1 Telling lists from single values`,
      level: `beginner`,
      paragraphs: [
        `APIs like to accept one item or many. If the single item is a primitive, check for the primitive with typeof and the array is left over. If the single item is an object, typeof cannot help, since both sides answer "object", and you use Array.isArray.`,
        `Convert to an array right at the start of the function. After that, one code path deals with everything.`
      ],
      analogy: `A courier accepts one parcel or a crate of parcels. At the depot everything goes into a crate, so the people further along only ever handle crates.`,
      wrongCode: `function tagLine(tags: string | string[]): string {
  if (typeof tags === "object") {
    return tags.join(" ");
  }
  return tags.join(" ");
}`,
      compilerError: `index.ts(5,15): error TS2339: Property 'join' does not exist on type 'string'.`,
      code: `interface Track {
  title: string;
}

function toTagList(tags: string | string[]): string[] {
  return typeof tags === "string" ? tags.split(",").map((tag) => tag.trim()) : tags;
}

function toQueue(tracks: Track | Track[]): Track[] {
  return Array.isArray(tracks) ? tracks : [tracks];
}

console.log(toTagList("folk, live"));
console.log(toTagList(["jazz"]));
console.log(toQueue({ title: "Low Tide" }).length);`,
      compilerResult: `No errors.`,
      output: `[ 'folk', 'live' ]
[ 'jazz' ]
1`,
      note: `readonly string[] and Array.isArray do not get along well: in the false branch the readonly array can remain. Checking typeof tags === "string" avoids the problem.`
    },
    {
      heading: `3.2 Objects that are callable`,
      level: `intermediate`,
      paragraphs: [
        `Functions are objects with properties, yet typeof reports "function" and never "object" for them. That matters when your union contains an options object and a callback. Both checks are safe, and the two never overlap.`,
        `TypeScript applies the same reasoning. It decides by looking for call signatures on the member, not by its name.`
      ],
      analogy: `A phone with a calculator is filed under phones, although it could sit with the calculators. The shop decided that being able to call somebody outweighs everything else.`,
      wrongCode: `interface RetryOptions {
  times: number;
}
type OnFail = (attempt: number) => void;

function attempts(setting: RetryOptions | OnFail): number {
  if (typeof setting === "function") {
    return setting.times;
  }
  return setting.times;
}`,
      compilerError: `index.ts(8,20): error TS2339: Property 'times' does not exist on type 'OnFail'.`,
      code: `interface RetryOptions {
  times: number;
}
type OnFail = (attempt: number) => void;

function run(setting: RetryOptions | OnFail): string {
  if (typeof setting === "function") {
    setting(1);
    return "callback given, 1 attempt";
  }
  return \`options given, \${setting.times} attempts\`;
}

console.log(run({ times: 4 }));
console.log(run((attempt) => console.log(\`attempt \${attempt} failed\`)));`,
      compilerResult: `No errors.`,
      output: `options given, 4 attempts
attempt 1 failed
callback given, 1 attempt`,
      note: `jQuery-style functions that accept "options or callback" are typed exactly like this. For new code, two properties on one options object are easier to extend.`
    }
  ]
};

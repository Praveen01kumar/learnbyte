import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Getting the result type of an async function`,
  level: `beginner`,
  paragraphs: [
    `An async function always returns a promise, so ReturnType of it is always Promise of something. You usually care about the something. Awaited<ReturnType<typeof fn>> gets it, and it is worth learning that phrase by heart.`,
    `Read it from the inside. typeof fn is the type of the function. ReturnType takes its result, a promise. Awaited opens the promise. Three words, three steps, and each step has one job.`,
    `When is this better than an interface? When the function builds an object whose shape is obvious from its body and is used only nearby. The type then follows the code. For anything exported to other teams an explicit interface is better, because then the compiler checks the function against the contract and not the other way round.`
  ],
  analogy: `You ask the kitchen what is in the soup of the day. You do not want to hear "a pot". You want to hear what is in the pot.`,
  wrongCode: `async function loadEpisode(id: number) {
  return { id, title: \`Episode \${id}\`, minutes: 42 };
}

type Episode = ReturnType<typeof loadEpisode>;

function teaser(episode: Episode): string {
  return episode.title;
}`,
  compilerError: `index.ts(8,18): error TS2339: Property 'title' does not exist on type 'Promise<{ id: number; title: string; minutes: number; }>'.`,
  code: `async function loadEpisode(id: number) {
  return { id, title: \`Episode \${id}\`, minutes: 42 };
}

type Episode = Awaited<ReturnType<typeof loadEpisode>>;

function teaser(episode: Episode): string {
  return \`\${episode.title}, \${episode.minutes} min\`;
}

const queue: Episode[] = [await loadEpisode(7), await loadEpisode(8)];
console.log(queue.map(teaser));`,
  compilerResult: `No errors.`,
  output: `[ 'Episode 7, 42 min', 'Episode 8, 42 min' ]`,
  note: `For an error like the one in the wrong version, tsc and the editor often add a hint asking whether you forgot await. Here the fix belongs in the type, not in the function body.`,
  mistakes: [
    `Swapping the order. ReturnType<Awaited<typeof fn>> first awaits a function type, which changes nothing, and you are back at the promise.`,
    `Copying the inferred shape into an interface and not using it as the function's return type. The two then drift apart silently.`
  ],
  edgeCases: [
    `If the function can return early with undefined, that undefined is part of the result. Combine with NonNullable when you want the type after the check.`
  ],
  subsections: [
    {
      heading: `2.1 Methods and object members`,
      level: `intermediate`,
      paragraphs: [
        `The function you are interested in is often a member of something: a repository object, a client instance, a class. Use an indexed access to reach it. For a value that is (typeof api)["getVenue"], for a class or interface it is Api["getVenue"].`,
        `Writing api.getVenue in a type position does not work, since a dot there means a namespace to the compiler. No instance is created and nothing is called. You are only pointing at a type.`
      ],
      analogy: `To find out what a certain vending machine button delivers, you read the label next to button C4. You do not have to buy the machine.`,
      wrongCode: `const api = {
  async getVenue(id: string) {
    return { id, seats: 320 };
  },
};

type Venue = Awaited<ReturnType<api.getVenue>>;`,
      compilerError: `index.ts(7,33): error TS2503: Cannot find namespace 'api'.`,
      code: `class VenueApi {
  async getVenue(id: string) {
    return { id, seats: 320 };
  }
  async listNights(venueId: string) {
    return [{ venueId, night: "Friday", sold: 288 }];
  }
}

type Venue = Awaited<ReturnType<VenueApi["getVenue"]>>;
type Night = Awaited<ReturnType<VenueApi["listNights"]>>[number];

function free(venue: Venue, night: Night): string {
  return \`\${night.night}: \${venue.seats - night.sold} left\`;
}

const client = new VenueApi();
const [friday] = await client.listNights("v1");
console.log(free(await client.getVenue("v1"), friday));`,
      compilerResult: `No errors.`,
      output: `Friday: 32 left`,
      note: `The [number] at the end takes the element type of the array. One small index saves you a separate type for each row.`
    },
    {
      heading: `2.2 A list of promises is not a promise`,
      level: `intermediate`,
      paragraphs: [
        `Mapping over an array with an async callback gives you Promise<X>[], an array containing promises. Awaited does nothing with it. An array is not a promise, so it passes through unchanged. Await on such an array has no effect either.`,
        `You want either the element, Awaited<(typeof jobs)[number]>, or the result of Promise.all, which gives you a promise for an array.`
      ],
      analogy: `Five receipts in your hand are not a receipt for five things. You still have to go to five counters, or give all of them to somebody who collects everything and comes back once.`,
      wrongCode: `const jobs = ["a.wav", "b.wav"].map(async (file) => ({ file, seconds: file.length }));

type Clips = Awaited<typeof jobs>;
const first = (clips: Clips) => clips[0].seconds;`,
      compilerError: `index.ts(4,42): error TS2339: Property 'seconds' does not exist on type 'Promise<{ file: string; seconds: number; }>'.`,
      code: `const jobs = ["a.wav", "intro.wav"].map(async (file) => ({ file, seconds: file.length }));

type Clip = Awaited<(typeof jobs)[number]>;

function longest(clips: Clip[]): Clip {
  return clips.reduce((best, clip) => (clip.seconds > best.seconds ? clip : best));
}

console.log(longest(await Promise.all(jobs)));`,
      compilerResult: `No errors.`,
      output: `{ file: 'intro.wav', seconds: 9 }`,
      note: `If you hover over a variable and see Promise<...>[] while you expected an array, there is a Promise.all missing.`
    }
  ]
};

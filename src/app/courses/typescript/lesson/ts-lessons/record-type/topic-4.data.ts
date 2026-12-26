import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Filling a Record at runtime`,
  level: `intermediate`,
  paragraphs: [
    `A table you type into the source is complete from the first moment. One that you fill in a loop is not, and the type system notices. An empty object is not a Record<"a" | "b", number>, because both properties are missing. For Record<string, number> an empty object is fine, since there are no required keys.`,
    `That leads to three patterns. Dictionaries with open keys start as {} and grow. Complete tables start with a value for each key, typically zero or an empty array. And if completeness only arrives later, you use Partial<Record<K, V>> while collecting and a full Record at the end.`,
    `What you should avoid is {} as Record<K, V>. It is the most common lie told about Records: the compiler now believes in properties that do not exist yet.`
  ],
  analogy: `A scoreboard shows 0 : 0 before kick-off. Nobody leaves it blank and explains that the numbers will come later.`,
  wrongCode: `type Answer = "yes" | "no" | "abstain";

const tally: Record<Answer, number> = {};
tally.yes = 1;`,
  compilerError: `index.ts(3,7): error TS2739: Type '{}' is missing the following properties from type 'Record<Answer, number>': yes, no, abstain`,
  code: `type Answer = "yes" | "no" | "abstain";

function count(ballots: Answer[]): Record<Answer, number> {
  const tally: Record<Answer, number> = { yes: 0, no: 0, abstain: 0 };
  for (const ballot of ballots) {
    tally[ballot] += 1;
  }
  return tally;
}

console.log(count(["yes", "no", "yes"]));`,
  compilerResult: `No errors.`,
  output: `{ yes: 2, no: 1, abstain: 0 }`,
  note: `Starting from zeros gives you more than a happy compiler. The result contains abstain: 0, and whoever draws the chart does not have to handle a missing bar.`,
  mistakes: [
    `Writing {} as Record<Answer, number> and then using += on the entries. undefined + 1 is NaN, and the NaN travels a long way before anybody sees it.`,
    `Annotating the callback result of reduce but not the initial value. Pass the type as an argument, reduce<Record<string, number>>, and both are covered.`
  ],
  edgeCases: [
    `Copying the whole object with a spread in every step of a reduce makes the work grow with the square of the number of entries. Inside a function that owns the object, plain assignment is fine.`
  ],
  subsections: [
    {
      heading: `4.1 Grouping items`,
      level: `intermediate`,
      paragraphs: [
        `Grouping is the everyday dictionary job: orders per customer, photos per year. The keys are data, so the type is Record<string, Item[]>. The nullish assignment operator creates the array the first time a key shows up.`,
        `This is also a spot where including undefined in the value type pays off, because the compiler then agrees that the first lookup can fail.`
      ],
      analogy: `Sorting laundry into piles, you do not prepare a pile for every colour in the world. You start a new pile when the first green sock appears.`,
      wrongCode: `interface Photo {
  file: string;
  year: number;
}

const byYear: Record<string, Photo[]> = {};
const holiday: Photo = { file: "beach.jpg", year: 2019 };
byYear[holiday.year] = holiday;`,
      compilerError: `index.ts(8,1): error TS2740: Type 'Photo' is missing the following properties from type 'Photo[]': length, pop, push, concat, and 29 more.`,
      code: `interface Photo {
  file: string;
  year: number;
}

function groupByYear(photos: Photo[]): Record<string, Photo[]> {
  const groups: Record<string, Photo[]> = {};
  for (const photo of photos) {
    (groups[photo.year] ??= []).push(photo);
  }
  return groups;
}

const albums = groupByYear([
  { file: "beach.jpg", year: 2019 },
  { file: "snow.jpg", year: 2021 },
  { file: "dunes.jpg", year: 2019 },
]);

for (const [year, photos] of Object.entries(albums)) {
  console.log(year, photos.map((photo) => photo.file));
}`,
      compilerResult: `No errors.`,
      output: `2019 [ 'beach.jpg', 'dunes.jpg' ]
2021 [ 'snow.jpg' ]`,
      note: `A numeric key may be used with a string-keyed Record, because the runtime turns it into a string anyway.`
    },
    {
      heading: `4.2 A generic helper that returns a complete Record`,
      level: `advanced`,
      paragraphs: [
        `Object.fromEntries is handy but its result is typed with string keys, whatever you put in. When you have a list of literal keys and want one computed value for each, wrap the loop in a generic function once and give it an honest return type.`,
        `Inside the helper one assertion is needed, as the compiler cannot follow the loop and see that every key gets a value. That is acceptable: one place, four lines, easy to check by eye.`
      ],
      analogy: `A stamp machine fills in the date on every page of a pad. You trust the machine after watching it once, and from then on you do not inspect each page.`,
      wrongCode: `const sensors = ["door", "window"] as const;
type Sensor = (typeof sensors)[number];

const armed: Record<Sensor, boolean> = Object.fromEntries(
  sensors.map((name) => [name, true]),
);`,
      compilerError: `index.ts(4,7): error TS2739: Type '{ [k: string]: true; }' is missing the following properties from type 'Record<"door" | "window", boolean>': door, window`,
      code: `function recordOf<K extends string, V>(keys: readonly K[], make: (key: K) => V): Record<K, V> {
  const result = {} as Record<K, V>;
  for (const key of keys) {
    result[key] = make(key);
  }
  return result;
}

const sensors = ["door", "window", "smoke"] as const;
const armed = recordOf(sensors, (name) => name !== "window");

console.log(armed);
console.log(armed.smoke ? "smoke sensor on" : "smoke sensor off");`,
      compilerResult: `No errors. armed is inferred as Record<"door" | "window" | "smoke", boolean>.`,
      output: `{ door: true, window: false, smoke: true }
smoke sensor on`,
      note: `The promise holds only if the list contains the whole union. A readonly K[] typed by hand could be missing a member, so derive K from the list as shown here.`
    }
  ]
};

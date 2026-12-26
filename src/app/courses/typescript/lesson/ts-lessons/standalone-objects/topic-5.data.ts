import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Copying and changing plain objects`,
  level: `intermediate`,
  paragraphs: [
    `Without a class there is no copy constructor, and you do not need one. The spread { ...original, changed: value } creates a new object with the same own properties, some of them replaced. The compiler calculates the type of the result from both parts.`,
    `Working with copies instead of changes has a practical advantage. Whoever still holds the old object keeps seeing the old values, and === tells you whether anything is new. State management in many front-end libraries relies on it.`,
    `Give functions that return such copies a declared return type. The compiler then checks the properties you wrote next to the spread, and a misspelled one is reported instead of travelling along unnoticed.`
  ],
  analogy: `To plan next year's garden you copy last year's sketch and redraw one bed. The old sketch stays in the folder, and you can still see what grew where.`,
  wrongCode: `interface GardenBed {
  readonly crop: string;
  readonly rows: number;
}

function replant(bed: GardenBed, crop: string): GardenBed {
  return { ...bed, crops: crop };
}`,
  compilerError: `index.ts(7,20): error TS2322: Type '{ crops: string; crop: string; rows: number; }' is not assignable to type 'GardenBed'.
  Object literal may only specify known properties, but 'crops' does not exist in type 'GardenBed'. Did you mean to write 'crop'?`,
  code: `interface GardenBed {
  readonly crop: string;
  readonly rows: number;
}

function replant(bed: GardenBed, crop: string): GardenBed {
  return { ...bed, crop };
}

const lastYear: GardenBed = { crop: "kale", rows: 4 };
const thisYear = replant(lastYear, "peas");

console.log(lastYear.crop, thisYear.crop, thisYear.rows);
console.log(lastYear === thisYear);`,
  compilerResult: `No errors.`,
  output: `kale peas 4
false`,
  note: `Put the changes behind the spread. In { crop, ...bed } the old value overwrites the new one.`,
  mistakes: [
    `Changing an object that was received as a parameter. The caller usually does not expect it.`,
    `Merging with Object.assign(target, extra) and forgetting that target itself is changed.`
  ],
  edgeCases: [
    `Spread copies only own enumerable properties. Prototype methods of class instances get lost, and getters turn into plain values.`
  ],
  subsections: [
    {
      heading: `5.1 Shallow copies share their inner objects`,
      level: `beginner`,
      paragraphs: [
        `A spread copies one level. Nested objects and arrays are taken over as references, so old and new share them. The compiler sees nothing wrong, because all types fit.`,
        `Copy each level that you want to change. If the inner parts are marked readonly, you are reminded of it by an error.`
      ],
      analogy: `Photocopy the cover sheet of a folder and you have two cover sheets. The appendix that both refer to still exists only once.`,
      wrongCode: `const weekPlan = { cook: "Inger", dishes: ["soup", "curry"] };
const nextWeek = { ...weekPlan, cook: "Dov" };

nextWeek.dishes.push("pancakes");
console.log(weekPlan.dishes);`,
      compilerError: `No compiler error. At runtime:
[ 'soup', 'curry', 'pancakes' ]`,
      code: `interface WeekPlan {
  readonly cook: string;
  readonly dishes: readonly string[];
}

function addDish(plan: WeekPlan, dish: string): WeekPlan {
  return { ...plan, dishes: [...plan.dishes, dish] };
}

const weekPlan: WeekPlan = { cook: "Inger", dishes: ["soup", "curry"] };
const nextWeek = addDish({ ...weekPlan, cook: "Dov" }, "pancakes");

console.log(weekPlan.dishes);
console.log(nextWeek.cook, nextWeek.dishes);`,
      compilerResult: `No errors.`,
      output: `[ 'soup', 'curry' ]
Dov [ 'soup', 'curry', 'pancakes' ]`,
      note: `Declaring the array as readonly string[] makes push a compile error, and with it the whole problem disappears.`
    },
    {
      heading: `5.2 Deep copies with structuredClone`,
      level: `intermediate`,
      paragraphs: [
        `For data with several levels Node, since version 17, and all current browsers offer structuredClone. It copies nested objects, arrays, dates, maps and sets, and its result has the type of the argument.`,
        `It is made for data and not for behaviour. Functions cannot be cloned and lead to an exception. The compiler does not know about that and lets the call through.`
      ],
      analogy: `A moving company will copy your furniture list to the last teaspoon. It cannot pack the habit of drinking tea at four.`,
      wrongCode: `const recorder = {
  tracks: ["intro"],
  play: () => "la la",
};

const copy = structuredClone(recorder);
console.log(copy.tracks);`,
      compilerError: `No compiler error. At runtime:
DOMException [DataCloneError]: () => "la la" could not be cloned.`,
      code: `const session = {
  room: "B",
  startedAt: new Date("2026-03-04T10:00:00Z"),
  tracks: [{ name: "intro", seconds: 12 }],
};

const backup = structuredClone(session);
session.tracks[0].seconds = 99;
session.startedAt.setUTCFullYear(2030);

console.log(backup.tracks[0].seconds);
console.log(backup.startedAt.toISOString());`,
      compilerResult: `No errors.`,
      output: `12
2026-03-04T10:00:00.000Z`,
      note: `JSON.parse(JSON.stringify(x)) is often recommended for this. It turns dates into strings and returns any, so you lose both the data and the type.`
    }
  ]
};

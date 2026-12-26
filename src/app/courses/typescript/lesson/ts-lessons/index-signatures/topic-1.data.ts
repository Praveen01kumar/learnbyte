import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A type for keys you do not know yet`,
  level: `beginner`,
  paragraphs: [
    `Object types introduced the syntax: { [word: string]: number } means "whatever string you put in the brackets, you get a number". The name word is only a hint for readers, so pick one that says what the keys are.`,
    `The checker falls back to the signature whenever no named property matches. counts["river"], counts[variable] and also counts.river then have the type number, and an assigned value must be a number. At runtime it is an ordinary object.`,
    `Notice the promise in there. TypeScript says number even for a word that was never counted, where JavaScript answers undefined. In the example below ?? 0 deals with it. Further down a compiler option makes sure you cannot forget it.`
  ],
  analogy: `A spice rack with blank labels can hold anything, as long as it is a spice in a jar. The carpenter did not need to know that you would buy sumac.`,
  wrongCode: `const counts = {};

for (const word of "row row row your boat".split(" ")) {
  counts[word] = (counts[word] ?? 0) + 1;
}`,
  compilerError: `index.ts(4,3): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{}'.
  No index signature with a parameter of type 'string' was found on type '{}'.
index.ts(4,19): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{}'.
  No index signature with a parameter of type 'string' was found on type '{}'.`,
  code: `interface WordCounts {
  [word: string]: number;
}

const counts: WordCounts = {};

for (const word of "row row row your boat".split(" ")) {
  counts[word] = (counts[word] ?? 0) + 1;
}

console.log(counts);
console.log(counts.row, counts["boat"]);`,
  compilerResult: `No errors.`,
  output: `{ row: 3, your: 1, boat: 1 }
3 1`,
  note: `An empty object literal without an annotation has the type {}, which has no properties at all. Dictionaries that start empty need their type written down.`,
  mistakes: [
    `Annotating the dictionary as object or {}. Both types say "something", and neither lets you look anything up.`,
    `Using any for the values because "it can be everything". unknown keeps the door open and still makes you check.`
  ],
  edgeCases: [
    `Keys are always strings or symbols at runtime. counts[5] and counts["5"] are the same entry.`
  ],
  subsections: [
    {
      heading: `1.1 Values can be any type, also nested ones`,
      level: `intermediate`,
      paragraphs: [
        `The part after the colon is a full type. It can be an array, an object, a function or another dictionary. Grouping records by some property is the everyday case: a string key and an array of records for each.`,
        `Give the value type its own name when it is more than a simple array. Errors become shorter, and functions that handle one entry can use the name.`
      ],
      analogy: `A filing cabinet has a drawer for each letter, and each drawer holds many folders. The cabinet only fixes that drawers contain folders. It does not know the names on them.`,
      wrongCode: `interface Sighting {
  bird: string;
  hour: number;
}

type ByPlace = { [place: string]: Sighting[] };

const log: ByPlace = {
  marsh: { bird: "heron", hour: 6 },
};`,
      compilerError: `index.ts(9,12): error TS2322: Type '{ bird: string; hour: number; }' is not assignable to type 'Sighting[]'.
  Object literal may only specify known properties, and 'bird' does not exist in type 'Sighting[]'.`,
      code: `interface Sighting {
  bird: string;
  hour: number;
}

type ByPlace = { [place: string]: Sighting[] };

function group(rows: readonly [string, Sighting][]): ByPlace {
  const result: ByPlace = {};
  for (const [place, sighting] of rows) {
    (result[place] ??= []).push(sighting);
  }
  return result;
}

const log = group([
  ["marsh", { bird: "heron", hour: 6 }],
  ["quarry", { bird: "kestrel", hour: 9 }],
  ["marsh", { bird: "snipe", hour: 7 }],
]);
console.log(log.marsh.map((item) => item.bird).join(", "));
console.log(Object.keys(log).length);`,
      compilerResult: `No errors.`,
      output: `heron, snipe
2`,
      note: `The ??= operator creates the array the first time a place appears. It is the shortest correct way to group into an object.`
    },
    {
      heading: `1.2 noUncheckedIndexedAccess in practice`,
      level: `intermediate`,
      paragraphs: [
        `The option was added in TypeScript 4.1 and it is not part of strict. When it is on, reading through an index signature gives you the value type plus undefined. Writing is not affected: you still have to assign a proper value.`,
        `After a check on a constant or on a fixed key, TypeScript narrows. For a key held in a variable that can change it does not, so copy the value into a const first. That is good style anyway, since you look up only once.`
      ],
      analogy: `Cloakroom staff who always say "let me see whether it is here" sound slower. They also never promise a coat that has gone home with somebody else.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true
  }
}`,
      wrongCode: `interface Votes {
  [option: string]: number;
}

const votes: Votes = { pizza: 4, soup: 2 };
console.log(votes["salad"].toFixed(1));`,
      compilerError: `index.ts(6,13): error TS2532: Object is possibly 'undefined'.`,
      code: `interface Votes {
  [option: string]: number;
}

const votes: Votes = { pizza: 4, soup: 2 };

function vote(option: string): void {
  votes[option] = (votes[option] ?? 0) + 1;
}

vote("salad");
vote("pizza");

const salad = votes["salad"];
console.log(salad === undefined ? "nobody" : salad.toFixed(1));
console.log(votes);`,
      compilerResult: `No errors.`,
      output: `1.0
{ pizza: 5, soup: 2, salad: 1 }`,
      note: `There is a hole in TypeScript 5.0: votes["salad"] += 1 is accepted even with the option on, and the result is NaN. Write the read and the fallback out, as the vote function does.`
    }
  ]
};

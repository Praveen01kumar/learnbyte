import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Library calls that may come back empty`,
  level: `intermediate`,
  paragraphs: [
    `Part of learning the flag is learning which built-in functions admit that they can fail. The declaration files say so. Array find, pop, shift and at return T | undefined. Map get returns V | undefined. String match and RegExp exec return an array or null. Environment variables are string | undefined.`,
    `Notice a deliberate gap. Reading an array with an index, or a Record<string, T> with an arbitrary key, is typed as if it always succeeded. That is not covered by strictNullChecks. The separate option noUncheckedIndexedAccess closes it.`,
    `For each of these calls there are four honest reactions: return early, use a fallback, throw with a good message, or restructure so the lookup cannot miss. Which one is right depends on whether absence is normal or a sign that something else is broken.`
  ],
  analogy: `A cloakroom attendant looks for your ticket number. "Not here" is a normal answer from a stranger's number, and an alarm if you handed in the coat a minute ago.`,
  wrongCode: `interface Tram {
  line: number;
  terminus: string;
}

const trams: Tram[] = [{ line: 3, terminus: "Harbour" }];
const nine = trams.find((tram) => tram.line === 9);
console.log(nine.terminus);`,
  compilerError: `index.ts(8,13): error TS18048: 'nine' is possibly 'undefined'.`,
  code: `interface Tram {
  line: number;
  terminus: string;
}

const trams: Tram[] = [
  { line: 3, terminus: "Harbour" },
  { line: 7, terminus: "Zoo" },
];

function terminusOf(line: number): string {
  const tram = trams.find((candidate) => candidate.line === line);
  return tram ? \`line \${line} ends at \${tram.terminus}\` : \`line \${line} does not run today\`;
}

console.log(terminusOf(7));
console.log(terminusOf(9));
console.log(trams.at(-1)?.terminus);`,
  compilerResult: `No errors.`,
  output: `line 7 ends at Zoo
line 9 does not run today
Zoo`,
  note: `For objects, a truthiness test is safe. A Tram can never be falsy.`,
  mistakes: [
    `Calling map.has(key) and expecting the following map.get(key) to be free of undefined. The checker does not connect the two calls.`,
    `Trusting list[0] because it compiled. On an empty list it is undefined, and the type did not mention it.`
  ],
  edgeCases: [
    `pop and shift return T | undefined even right after you tested list.length > 0. The length test does not narrow an ordinary array type.`
  ],
  subsections: [
    {
      heading: `4.1 One lookup instead of has and get`,
      level: `intermediate`,
      paragraphs: [
        `It is natural to ask whether a key exists and then fetch it. TypeScript treats those as two unrelated calls, and strictly speaking it is right: something could have changed the map in between. Fetch once, keep the result in a const, test the const.`,
        `That is also a single hash lookup instead of two, which is a small bonus on hot paths.`
      ],
      analogy: `Do not phone the shop to ask whether they have the lamp and then phone again to order it. Ask them to put it aside in the first call, and see what they say.`,
      wrongCode: `const prices = new Map([["tulip", 1.2]]);

function bouquet(flower: string, stems: number): number {
  if (prices.has(flower)) {
    return prices.get(flower) * stems;
  }
  return 0;
}`,
      compilerError: `index.ts(5,12): error TS2532: Object is possibly 'undefined'.`,
      code: `const prices = new Map([["tulip", 1.2], ["iris", 0]]);

function bouquet(flower: string, stems: number): string {
  const price = prices.get(flower);
  if (price === undefined) {
    return \`we do not sell \${flower}\`;
  }
  return \`\${stems} x \${flower} = \${(price * stems).toFixed(2)}\`;
}

console.log(bouquet("tulip", 10));
console.log(bouquet("iris", 3));
console.log(bouquet("cactus", 1));`,
      compilerResult: `No errors.`,
      output: `10 x tulip = 12.00
3 x iris = 0.00
we do not sell cactus`,
      note: `has is still the right call when the map may legitimately store undefined as a value. Then get alone cannot tell the two cases apart.`
    },
    {
      heading: `4.2 Filtering the gaps out of a list`,
      level: `advanced`,
      paragraphs: [
        `Map a list of ids through a lookup and you get an array with holes in it. Filtering with id !== undefined removes them at runtime, but in TypeScript 5.0 the element type stays T | undefined, because filter cannot tell what your callback proved. You state it with a type predicate.`,
        `TypeScript 5.5 infers such predicates by itself (course only, not usable in this site's code). Until then, a tiny reusable helper does the job.`
      ],
      analogy: `Sieving flour removes the lumps, yet the bag still says "may contain lumps" until somebody prints a new label.`,
      wrongCode: `const readings: (number | undefined)[] = [18.5, undefined, 21];
const valid: number[] = readings.filter((reading) => reading !== undefined);`,
      compilerError: `index.ts(2,7): error TS2322: Type '(number | undefined)[]' is not assignable to type 'number[]'.
  Type 'number | undefined' is not assignable to type 'number'.
    Type 'undefined' is not assignable to type 'number'.`,
      code: `function isPresent<T>(value: T | null | undefined): value is T {
  return value != null;
}

const readings: (number | undefined)[] = [18.5, undefined, 21, 0];
const valid: number[] = readings.filter(isPresent);
const average = valid.reduce((sum, reading) => sum + reading, 0) / valid.length;

console.log(valid.length, average.toFixed(2));

const viaFlatMap = readings.flatMap((reading) => (reading === undefined ? [] : [reading]));
console.log(viaFlatMap.join(" "));`,
      compilerResult: `No errors.`,
      output: `3 13.17
18.5 21 0`,
      note: `filter(Boolean) looks shorter, does not change the element type in 5.0, and would also throw away the zero.`
    }
  ]
};

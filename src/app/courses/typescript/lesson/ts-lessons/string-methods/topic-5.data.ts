import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Replacing and matching with patterns`,
  level: `intermediate`,
  paragraphs: [
    `replace with a string as first argument changes the first occurrence and nothing after it. This has surprised everybody at least once. For all occurrences there is replaceAll, or a regular expression with the g flag.`,
    `The replacement may be a function. It is called for each match and its return value goes into the text, which turns replace into a small template engine. The parameters are the match, then the groups, then the position. In the lib files these extra parameters are typed as any, so annotate them yourself.`,
    `One rule about replaceAll is not part of the types: a regular expression passed to it must have the g flag. Without it you get a TypeError at runtime.`
  ],
  analogy: `Telling a painter "paint the door green" in a house with six doors gets you one green door. If you want them all, say "all doors".`,
  wrongCode: `const slogan = "fresh bread, fresh rolls";
console.log(slogan.replace("fresh", "warm"));
console.log(slogan.replaceAll(/fresh/, "warm"));`,
  compilerError: `No compiler error. At runtime:
warm bread, fresh rolls
TypeError: String.prototype.replaceAll called with a non-global RegExp argument`,
  code: `const slogan = "fresh bread, fresh rolls";
console.log(slogan.replaceAll("fresh", "warm"));

const values = new Map([["name", "Priya"], ["seat", "14C"]]);
const template = "Dear {name}, your seat is {seat}. Gate: {gate}";

const letter = template.replace(/\\{(\\w+)\\}/g, (whole: string, key: string) => {
  return values.get(key) ?? whole;
});
console.log(letter);`,
  compilerResult: `No errors.`,
  output: `warm bread, warm rolls
Dear Priya, your seat is 14C. Gate: {gate}`,
  note: `Unknown placeholders stay visible in this version. For a letter to a customer that is ugly, but you will notice it in the first test.`,
  mistakes: [
    `Building a regular expression from user input without escaping it. A dot or a bracket in the input then has a special meaning. With replaceAll and a plain string there is no such problem.`,
    `Forgetting that $ is special in replacement strings. "$&" inserts the match. A replacer function returns its text literally.`
  ],
  edgeCases: [
    `A regular expression object with the g flag remembers its position between calls to test and exec. Reusing a shared one with test gives alternating results.`
  ],
  subsections: [
    {
      heading: `5.1 match returns null, and groups may be missing`,
      level: `intermediate`,
      paragraphs: [
        `match with a pattern that has no g flag returns a RegExpMatchArray or null. The compiler insists on a check for null, and this is one of the most useful errors in the whole area.`,
        `Then come the groups. Under default settings match[1] is typed as string, even if the group is optional and did not take part. Named groups live in match.groups, which is optional as a whole, and the individual names are typed as string without the compiler knowing which names your pattern has.`
      ],
      analogy: `You ask at the lost property office for a blue umbrella. First find out whether they have one at all. Then look whether the name tag is still on it.`,
      wrongCode: `const logLine = "worker started";
const parts = logLine.match(/took (\\d+) ms/);
console.log(Number(parts[1]) / 1000);`,
      compilerError: `index.ts(3,20): error TS18047: 'parts' is possibly 'null'.`,
      code: `interface Timing {
  task: string;
  ms: number;
}

function parseTiming(line: string): Timing | undefined {
  const groups = line.match(/^(?<task>\\w+) took (?<ms>\\d+) ms$/)?.groups;
  if (groups === undefined) return undefined;
  return { task: groups.task, ms: Number(groups.ms) };
}

console.log(parseTiming("resize took 840 ms"));
console.log(parseTiming("worker started"));`,
      compilerResult: `No errors.`,
      output: `{ task: 'resize', ms: 840 }
undefined`,
      note: `Rename a group in the pattern and the compiler stays silent about groups.task. Keep the pattern and the reading code next to each other.`
    },
    {
      heading: `5.2 All matches with matchAll`,
      level: `advanced`,
      paragraphs: [
        `With the g flag, match returns the matched texts and drops the groups. If you need the groups of each match, use matchAll. It returns an iterator, so you loop over it with for...of or spread it into an array.`,
        `Like replaceAll it demands the g flag and throws without it. And it never returns null: no matches means an iterator that yields nothing, so the loop simply does not run.`
      ],
      analogy: `A bird ringer who writes down only "seven birds" has a number. One who notes species and ring number for each has data to work with.`,
      wrongCode: `const booking = "2x lamp, 1x rug";
const matches = booking.matchAll(/(\\d+)x (\\w+)/g);
console.log(matches.length);`,
      compilerError: `index.ts(3,21): error TS2339: Property 'length' does not exist on type 'IterableIterator<RegExpMatchArray>'.`,
      code: `const booking = "2x lamp, 1x rug, 12x hook";

const amounts = new Map<string, number>();
for (const [, count, article] of booking.matchAll(/(\\d+)x (\\w+)/g)) {
  amounts.set(article, Number(count));
}

console.log(amounts.get("hook"), amounts.size);
console.log(booking.match(/\\d+x/g));
console.log([..."nothing here".matchAll(/\\d+x/g)].length);`,
      compilerResult: `No errors.`,
      output: `12 3
[ '2x', '1x', '12x' ]
0`,
      note: `The leading comma in the pattern skips the complete match at index 0. The groups start at index 1.`
    }
  ]
};

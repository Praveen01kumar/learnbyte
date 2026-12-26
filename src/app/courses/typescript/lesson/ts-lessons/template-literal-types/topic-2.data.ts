import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Unions in the holes multiply`,
  level: `beginner`,
  paragraphs: [
    `Put a union in one hole and you get one string per member. Put unions in two holes and you get every pairing. Three sizes and four colours are twelve strings, and you wrote seven words.`,
    `Internally the compiler takes the first union, joins each member to each member of the second, and carries on with the third. Mathematicians call that a cross product. The size is simply the product of the member counts, which is pleasant for small lists and turns against you quickly, as the last part of this topic shows.`,
    `The advantage over a handwritten list is maintenance. Add a side to the example and all combinations with it exist at once, in every place that uses the type.`
  ],
  analogy: `An ice cream stand with five flavours and three cones does not print fifteen signs. The two lists on the wall are enough for you to know what can be ordered.`,
  wrongCode: `type Vertical = "north" | "south";
type Horizontal = "east" | "west";
type Corner = \`\${Vertical}-\${Horizontal}\`;

const camera: Corner = "east-north";`,
  compilerError: `index.ts(5,7): error TS2322: Type '"east-north"' is not assignable to type '"north-east" | "north-west" | "south-east" | "south-west"'.`,
  code: `type Vertical = "north" | "south";
type Horizontal = "east" | "west";
type Corner = \`\${Vertical}-\${Horizontal}\`;

const rows: Vertical[] = ["north", "south"];
const columns: Horizontal[] = ["east", "west"];
const corners: Corner[] = rows.flatMap((row) => columns.map((column): Corner => \`\${row}-\${column}\`));

console.log(corners.length, corners);`,
  compilerResult: `No errors.`,
  output: `4 [ 'north-east', 'north-west', 'south-east', 'south-west' ]`,
  note: `The order of the holes is part of the type. "east-north" uses two valid words and is still wrong, which is a mistake that a review easily misses.`,
  mistakes: [
    `Expecting the type to provide the list at runtime. If you need to loop over the combinations, you build the array yourself, as corners does.`,
    `Leaving out the return type in a mapping callback. Without the Corner annotation, the callback has to rely on context, and in longer chains the result falls back to string[].`
  ],
  edgeCases: [
    `The same hole type used twice is multiplied with itself. It does not mean "the same word twice", so a template with Vertical in both holes also contains "north-south".`
  ],
  subsections: [
    {
      heading: `2.1 Only the pairs that exist`,
      level: `intermediate`,
      paragraphs: [
        `Real products rarely come in every combination. You can subtract the impossible ones with Exclude, which reads well when there are one or two exceptions. Exclude does not complain about a misspelled exception though, so the list silently stays too long.`,
        `With more exceptions, turn it around. Describe per item which variants exist, build the strings item by item with a mapped type, and collect the values with an indexed access. The table becomes the single place where you maintain the range.`
      ],
      analogy: `A menu could state "every main dish with every side, except fish with gravy, except risotto with chips". Listing the sides under each dish is longer to write and faster to read.`,
      wrongCode: `interface Mugs {
  small: "white" | "green";
  large: "white";
}

type MugCode = { [Size in keyof Mugs]: \`\${Size}/\${Mugs[Size]}\` }[keyof Mugs];

const order: MugCode = "large/green";`,
      compilerError: `index.ts(8,7): error TS2322: Type '"large/green"' is not assignable to type 'MugCode'.`,
      code: `interface Mugs {
  small: "white" | "green";
  large: "white";
}

type MugCode = { [Size in keyof Mugs]: \`\${Size}/\${Mugs[Size]}\` }[keyof Mugs];

const stock = new Map<MugCode, number>([["small/white", 12], ["small/green", 3], ["large/white", 7]]);

function sell(code: MugCode): string {
  const left = (stock.get(code) ?? 0) - 1;
  stock.set(code, left);
  return \`\${code}: \${left} left\`;
}

console.log(sell("small/green"));
console.log(sell("large/white"));`,
      compilerResult: `No errors. MugCode has three members, not the four that a plain template of both unions would give.`,
      output: `small/green: 2 left
large/white: 6 left`,
      note: `Inside the mapped type, Size is one key at a time. That is why Mugs[Size] contains only the colours of that size.`
    },
    {
      heading: `2.2 The ceiling at one hundred thousand`,
      level: `advanced`,
      paragraphs: [
        `A template type may not grow without limit. If the product of all holes reaches 100,000 members, the compiler gives up with TS2590 and the alias turns into any wherever you use it. Four digits make 10,000 strings and pass. A fifth digit is exactly one too many, and with letters the fourth hole already bursts it.`,
        `Long before the hard limit you feel it in the editor. Each member is a separate type that has to be created and compared, and error messages turn into walls of text. A union of a few hundred is fine. If you catch yourself spelling out codes character by character, choose a looser pattern for the type and let runtime code count the characters.`
      ],
      analogy: `A locksmith can hang a sample of every key for a three-pin lock on the wall. For a ten-pin lock he keeps one drawing and a gauge.`,
      wrongCode: `type Half = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k" | "l" | "m";
type Letter = Half | "n" | "o" | "p" | "q" | "r" | "s" | "t" | "u" | "v" | "w" | "x" | "y" | "z";
type BikeLock = \`\${Letter}\${Letter}\${Letter}\${Letter}\`;

const redBike: BikeLock = "moss";`,
      compilerError: `index.ts(3,17): error TS2590: Expression produces a union type that is too complex to represent.`,
      code: `type BikeLock = \`lock:\${string}\`;

function toLock(letters: string): BikeLock {
  if (!/^[a-z]{4}$/.test(letters)) {
    throw new RangeError(\`expected four letters, got "\${letters}"\`);
  }
  return \`lock:\${letters}\`;
}

console.log(toLock("moss"));
try {
  console.log(toLock("fern7"));
} catch (error) {
  console.log(error instanceof RangeError ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `lock:moss
expected four letters, got "fern7"`,
      note: `The error appears at the alias, not where you use it. Everything typed with that alias is unchecked until you fix it, so do not leave it for later.`
    }
  ]
};

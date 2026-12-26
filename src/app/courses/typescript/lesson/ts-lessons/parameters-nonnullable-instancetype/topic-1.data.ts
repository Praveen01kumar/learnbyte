import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Parameters: the argument list as a type`,
  level: `beginner`,
  paragraphs: [
    `Parameters<F> takes a function type and gives you its parameters as a tuple. For a function that is declared in your code you write typeof in front of its name, because the helper wants a type and the name is a value.`,
    `The tuple keeps more than the types. Optional parameters stay optional elements, a default value makes an element optional as well, a rest parameter becomes a rest element, and even the names survive as labels. The labels have no effect on checking. They show up in the editor when you hover or call, and that is reason enough to be glad about them.`,
    `A typical use is storing a call. You collect the arguments now and spread them into the function later. Because the stored value has the tuple type, the spread is checked like an ordinary call.`
  ],
  analogy: `A tailor's order form has boxes for chest, waist and an optional box for a monogram. You can fill in the form today and hand it over next week, and it will still ask for exactly what the tailor needs.`,
  wrongCode: `function reserveLane(player: string, hour: number, shoes = 0): string {
  return \`\${player} at \${hour}:00, \${shoes} shoes\`;
}

const evening: Parameters<typeof reserveLane> = ["Mira"];
const morning: Parameters<reserveLane> = ["Mira", 8];`,
  compilerError: `index.ts(5,7): error TS2322: Type '[string]' is not assignable to type '[player: string, hour: number, shoes?: number | undefined]'.
  Source has 1 element(s) but target requires 2.
index.ts(6,27): error TS2749: 'reserveLane' refers to a value, but is being used as a type here. Did you mean 'typeof reserveLane'?`,
  code: `function reserveLane(player: string, hour: number, shoes = 0): string {
  return \`\${player} at \${hour}:00, \${shoes} shoes\`;
}

type Booking = Parameters<typeof reserveLane>;

const waitingList: Booking[] = [
  ["Mira", 18],
  ["Jonas", 19, 2],
];

for (const booking of waitingList) {
  console.log(reserveLane(...booking));
}`,
  compilerResult: `No errors. Booking is a tuple with two required elements and an optional third one, so both entries are accepted.`,
  output: `Mira at 18:00, 0 shoes
Jonas at 19:00, 2 shoes`,
  note: `Without the annotation, ["Mira", 18] would be an array of string | number, and the spread into reserveLane would be refused.`,
  mistakes: [
    `Forgetting typeof. The message for that is TS2749, and it even suggests the correct spelling.`,
    `Copying the parameter list into an interface "for clarity". From then on there are two versions of the truth.`
  ],
  edgeCases: [
    `Parameters never contains the this parameter, because callers do not pass it between the parentheses.`
  ],
  subsections: [
    {
      heading: `1.1 Picking one argument by its position`,
      level: `beginner`,
      paragraphs: [
        `The result is a tuple, so you can index it. Parameters<F>[0] is the type of the first argument, Parameters<F>[1] of the second. This is the escape route when a library exports a function but forgets to export the type of its options.`,
        `If the parameter is optional, undefined is part of what you get. For a variable that always holds an options object, you want to take that off, and NonNullable from later in this lesson is the right tool. Combining the two is so common that you should learn to read it as one phrase.`
      ],
      analogy: `You want to know which size of battery the lamp takes. You do not need the whole manual, only the second line of the parts list.`,
      wrongCode: `function printScore(title: string, options?: { copies: number; duplex: boolean }): string {
  return \`\${title} x\${options?.copies ?? 1}\`;
}

type PrintOptions = Parameters<typeof printScore>[1];
const draft: PrintOptions = { copies: 2, duplex: true };
const later: PrintOptions = undefined;
console.log(later.copies);`,
      compilerError: `index.ts(8,13): error TS18048: 'later' is possibly 'undefined'.`,
      code: `function printScore(title: string, options?: { copies: number; duplex: boolean }): string {
  return \`\${title} x\${options?.copies ?? 1}\${options?.duplex ? " duplex" : ""}\`;
}

type PrintOptions = NonNullable<Parameters<typeof printScore>[1]>;

const forChoir: PrintOptions = { copies: 24, duplex: true };
const forSoloist: PrintOptions = { ...forChoir, copies: 1 };

console.log(printScore("Evening Song", forChoir));
console.log(printScore("Evening Song", forSoloist));
console.log(printScore("Evening Song"));`,
      compilerResult: `No errors.`,
      output: `Evening Song x24 duplex
Evening Song x1 duplex
Evening Song x1`,
      note: `Positions are fragile: insert a parameter at the front and [1] means something else. In your own code, give the options type a name and export it.`
    },
    {
      heading: `1.2 Overloaded and generic functions`,
      level: `intermediate`,
      paragraphs: [
        `A function with several overloads has several parameter lists, but the helper can only return one. It takes the last overload in the source. The others are not merged in and there is no warning, so a perfectly valid call can suddenly fail to fit the tuple.`,
        `A generic function has another weakness. When you name it without calling it, nobody has chosen the type argument. Each type parameter is replaced by its constraint, or by unknown if it has none. An instantiation expression (since 4.7) repairs that: write the type argument after the function name, inside the typeof query.`
      ],
      analogy: `Ask a shopkeeper who sells by the piece, by weight and by the metre "how do you sell?" and you get one answer: whatever he did last. Ask "how do you sell apples?" and the answer is useful.`,
      wrongCode: `function weigh(grams: number): string;
function weigh(text: string, unit: "g" | "oz"): string;
function weigh(amount: number | string, unit = "g"): string {
  return \`\${amount}\${unit}\`;
}

const byNumber: Parameters<typeof weigh> = [250];`,
      compilerError: `index.ts(7,45): error TS2322: Type 'number' is not assignable to type 'string'.`,
      code: `function shelve<Item>(item: Item, shelf: Item[]): number {
  shelf.push(item);
  return shelf.length;
}

type LooseArgs = Parameters<typeof shelve>;
type JarArgs = Parameters<typeof shelve<string>>;

const loose: LooseArgs = [42, ["anything", true]];
const jar: JarArgs = ["quince jelly", ["honey"]];

console.log(loose.length, shelve(...jar), jar[1]);`,
      compilerResult: `No errors. LooseArgs contains unknown and accepts the odd mixture. JarArgs contains string twice.`,
      output: `2 2 [ 'honey', 'quince jelly' ]`,
      note: `For an overloaded function, write down the tuple you need by hand, or split the function into two with different names. The second option usually improves the API too.`
    }
  ]
};

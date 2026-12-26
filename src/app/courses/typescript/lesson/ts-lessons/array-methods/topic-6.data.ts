import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Where types and callbacks need help`,
  level: `advanced`,
  paragraphs: [
    `Array methods were typed for lists of any length with one element type. Three situations stretch that model: tuples, asynchronous callbacks, and checks that concern the whole array.`,
    `For the last case there is a nice solution. every also has a version with a type predicate. If the test holds for all elements, the array itself is narrowed in the branch, so (string | number)[] becomes string[]. No copy is made.`,
    `In the other two cases you have to do something yourself. The subtopics show what.`
  ],
  analogy: `A tool set covers most repairs. For the odd screw you need an adapter, and it is better to have it in the box than to turn the screw with pliers.`,
  wrongCode: `function joinNames(cells: Array<string | number>): string {
  if (cells.every((cell) => typeof cell === "string")) {
    return cells.map((cell) => cell.toUpperCase()).join(" ");
  }
  return "mixed row";
}`,
  compilerError: `index.ts(3,37): error TS2339: Property 'toUpperCase' does not exist on type 'string | number'.
  Property 'toUpperCase' does not exist on type 'number'.`,
  code: `const isText = (cell: string | number): cell is string => typeof cell === "string";

function joinNames(cells: Array<string | number>): string {
  if (cells.every(isText)) {
    return cells.map((cell) => cell.toUpperCase()).join(" ");
  }
  return "mixed row";
}

console.log(joinNames(["dill", "mint"]));
console.log(joinNames(["dill", 4]));`,
  compilerResult: `No errors.`,
  output: `DILL MINT
mixed row`,
  note: `The empty array passes this test too. It becomes string[] with no elements, which is correct and rarely a problem.`,
  mistakes: [
    `Annotating callback parameters with any when an error appears. The parameter already has a type, and the annotation hides the mistake.`,
    `Forcing a result with as, although a predicate or flatMap would prove it.`
  ],
  edgeCases: [
    `The third callback argument is the array itself. Changing it during the walk has defined but confusing effects, so do not.`
  ],
  subsections: [
    {
      heading: `6.1 Tuples lose their length`,
      level: `advanced`,
      paragraphs: [
        `Call map on a tuple with three elements and you get an ordinary array. The declaration of map says U[], and the length is gone. If a following function needs three elements, the compiler refuses.`,
        `A helper with a mapped type over the tuple keeps the length. It needs one assertion inside, and its callers get an exact type.`
      ],
      analogy: `Three numbered seats are taken out for cleaning and come back as "some seats". They are the same ones, only the numbers are missing on the delivery note.`,
      wrongCode: `type Rgb = [red: number, green: number, blue: number];

const soil: Rgb = [120, 80, 40];
const lighter: Rgb = soil.map((channel) => channel + 20);`,
      compilerError: `index.ts(4,7): error TS2322: Type 'number[]' is not assignable to type 'Rgb'.
  Target requires 3 element(s) but source may have fewer.`,
      code: `type Rgb = [red: number, green: number, blue: number];

function mapTuple<T extends readonly unknown[], U>(
  tuple: readonly [...T],
  change: (value: T[number], index: number) => U,
): { [K in keyof T]: U } {
  return tuple.map(change) as { [K in keyof T]: U };
}

const soil: Rgb = [120, 80, 40];
const lighter: Rgb = mapTuple(soil, (channel) => channel + 20);

console.log(lighter.length, lighter.join(","));`,
      compilerResult: `No errors.`,
      output: `3 140,100,60`,
      note: `For two or three elements, destructuring and writing a new tuple by hand is just as good and needs no helper.`
    },
    {
      heading: `6.2 Asynchronous callbacks`,
      level: `advanced`,
      paragraphs: [
        `An async function returns a promise at once. map with an async callback therefore gives Promise<T>[], and you wait for it with Promise.all. That runs the tasks side by side. For one after the other, use for...of with await.`,
        `Dangerous are filter, some and every. They look only at whether the result is truthy, and a promise always is. In 5.0 the declaration accepts any return value there, so an async filter compiles and keeps everything. forEach does not wait either.`
      ],
      analogy: `You ask ten people whether they want coffee, and each hands you a sealed envelope. Whoever counts envelopes as "yes" brews ten cups.`,
      wrongCode: `async function inStock(product: string): Promise<boolean> {
  return product !== "leeks";
}

const wanted = ["beans", "leeks"];
const available = wanted.filter(async (product) => inStock(product));
console.log(available.join(", "));`,
      compilerError: `No compiler error. At runtime:
beans, leeks`,
      code: `async function inStock(product: string): Promise<boolean> {
  return product !== "leeks";
}

async function filterAsync<T>(
  items: readonly T[],
  test: (item: T) => Promise<boolean>,
): Promise<T[]> {
  const verdicts = await Promise.all(items.map(test));
  return items.filter((_, index) => verdicts[index] === true);
}

console.log((await filterAsync(["beans", "leeks", "sage"], inStock)).join(", "));

for (const product of ["beans", "leeks"]) {
  console.log(product, await inStock(product));
}`,
      compilerResult: `No errors.`,
      output: `beans, sage
beans true
leeks false`,
      note: `typescript-eslint has the rule no-misused-promises, which reports async callbacks in such places. Switch it on.`
    },
    {
      heading: `6.3 Chains, loops and cost`,
      level: `intermediate`,
      paragraphs: [
        `Each map or filter goes over the whole array and creates a new one. For a few thousand elements you will not measure it. It becomes noticeable with large data, or when a search runs inside another loop: find within map looks at up to n times m elements.`,
        `First replace nested searches by a Map or Set. That changes the growth of the effort. Merging three passes into one only changes a constant factor and usually costs readability.`
      ],
      analogy: `Looking up each guest by leafing through the whole phone book takes all evening. Writing with a faster pen does not help. A register does.`,
      code: `interface Delivery {
  customerId: number;
  boxes: number;
}

const customers = [{ id: 1, village: "Aldbrook" }, { id: 2, village: "Fenwick" }];
const deliveries: Delivery[] = [
  { customerId: 2, boxes: 3 },
  { customerId: 1, boxes: 1 },
  { customerId: 5, boxes: 2 },
];

const villageById = new Map(customers.map(({ id, village }) => [id, village] as const));

const labels = deliveries.map(
  ({ customerId, boxes }) => \`\${villageById.get(customerId) ?? "unknown"}: \${boxes}\`,
);
console.log(labels.join(" | "));`,
      compilerResult: `No errors.`,
      output: `Fenwick: 3 | Aldbrook: 1 | unknown: 2`,
      note: `as const makes each pair a tuple. Without it you would pass an array of mixed values, and the Map constructor would refuse it.`
    }
  ]
};

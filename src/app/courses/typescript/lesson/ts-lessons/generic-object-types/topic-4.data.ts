import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Nesting frames and shapes that contain themselves`,
  level: `advanced`,
  paragraphs: [
    `Frames can be put inside each other: a loading state of a page of bookings with cabins. Written out, that is Loadable<Page<Booking<Cabin>>>. It is correct and precise, and nobody wants to read it five times. Name the combination that has a meaning in your application, for example CabinOverview.`,
    `A generic type may also refer to itself. A category has subcategories, a comment has replies. The type passes its parameter on to itself, so that the whole tree has the same content. TypeScript resolves the reference only when needed, which is why this does not run forever.`,
    `For the self-reference you need a place where it can end. An array can be empty, an optional member can be missing. Without such an exit you would describe an object that cannot be built.`
  ],
  analogy: `Russian dolls are all painted in the same way, and each one contains either another doll or nothing. If the smallest had to contain one too, the carver would never finish.`,
  wrongCode: `interface Folder<Content> {
  name: string;
  content: Content;
  inside: Folder<Content>[];
}

const maps: Folder<number> = {
  name: "maps",
  content: 3,
  inside: [{ name: "trails", content: "12", inside: [] }],
};`,
  compilerError: `index.ts(10,30): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `interface Folder<Content> {
  name: string;
  content: Content;
  inside: Folder<Content>[];
}

function total<Content>(folder: Folder<Content>, sizeOf: (content: Content) => number): number {
  return folder.inside.reduce((sum, child) => sum + total(child, sizeOf), sizeOf(folder.content));
}

const maps: Folder<string[]> = {
  name: "maps",
  content: ["overview.pdf"],
  inside: [
    { name: "trails", content: ["north.pdf", "lake.pdf"], inside: [] },
    { name: "old", content: [], inside: [] },
  ],
};

console.log(total(maps, (files) => files.length));
console.log(total(maps, (files) => files.join("").length));`,
  compilerResult: `No errors.`,
  output: `3
29`,
  note: `The error for the wrong tree names the member deep inside and not the whole object. With recursive types that saves a lot of searching.`,
  mistakes: [
    `Giving the children another argument than the parent by mistake, for instance Folder<unknown>[]. The content is lost one level down.`,
    `Passing long nested types around in signatures instead of naming them.`
  ],
  edgeCases: [
    `At runtime a tree can contain a cycle, although the type looks finite. If the data can refer back, your function needs a set of nodes it has already visited.`
  ],
  subsections: [
    {
      heading: `4.1 Transforming a whole tree`,
      level: `advanced`,
      paragraphs: [
        `What map is for arrays, a recursive function is for trees: same structure, new content. It converts the content of the node and calls itself for the children. Two type parameters, and the return type keeps the promise that nothing but the content changes.`,
        `With this function, formatting, translating or measuring a tree are one-liners.`
      ],
      analogy: `When a chain of hotels gets new door signs, every room keeps its floor and its neighbours. Only what it says on the door is different.`,
      wrongCode: `interface Branch<Leaf> {
  leaf: Leaf;
  branches: Branch<Leaf>[];
}

function mapBranch<Before, After>(branch: Branch<Before>, change: (leaf: Before) => After): Branch<After> {
  return { leaf: change(branch.leaf), branches: branch.branches };
}`,
      compilerError: `index.ts(7,39): error TS2322: Type 'Branch<Before>[]' is not assignable to type 'Branch<After>[]'.
  Type 'Branch<Before>' is not assignable to type 'Branch<After>'.
    Type 'Before' is not assignable to type 'After'.
      'After' could be instantiated with an arbitrary type which could be unrelated to 'Before'.`,
      code: `interface Branch<Leaf> {
  leaf: Leaf;
  branches: Branch<Leaf>[];
}

function mapBranch<Before, After>(branch: Branch<Before>, change: (leaf: Before) => After): Branch<After> {
  return { leaf: change(branch.leaf), branches: branch.branches.map((child) => mapBranch(child, change)) };
}

const trail: Branch<{ sign: string; km: number }> = {
  leaf: { sign: "Car park", km: 0 },
  branches: [
    { leaf: { sign: "Ford", km: 1.8 }, branches: [{ leaf: { sign: "Summit", km: 5.2 }, branches: [] }] },
    { leaf: { sign: "Kiosk", km: 0.4 }, branches: [] },
  ],
};

const miles = mapBranch(trail, ({ km }) => Number((km * 0.621).toFixed(1)));
console.log(JSON.stringify(miles));`,
      compilerResult: `No errors.`,
      output: `{"leaf":0,"branches":[{"leaf":1.1,"branches":[{"leaf":3.2,"branches":[]}]},{"leaf":0.2,"branches":[]}]}`,
      note: `In the first version the children were passed on unconverted. Such an omission is very hard to spot at runtime, because the top level looks right.`
    },
    {
      heading: `4.2 Either one or a nested list of them`,
      level: `advanced`,
      paragraphs: [
        `A recursive alias can describe values that are nested to any depth: a stop, or a list of stops, or a list of lists. The alias refers to itself inside an array, and that is permitted.`,
        `A function that flattens such a value uses recursion as well. Give the parameter readonly arrays, so that it accepts frozen data too.`
      ],
      analogy: `An instruction can be "turn left" or a list of instructions, one of which may again be a list. To walk the route, you follow them one by one and at some point no longer notice how they were bundled.`,
      wrongCode: `type Nested<Item> = Item | readonly Nested<Item>[];

const route: Nested<string> = ["Car park", ["Ford", ["Summit", 2160]], "Kiosk"];`,
      compilerError: `index.ts(3,64): error TS2322: Type 'number' is not assignable to type 'Nested<string>'.`,
      code: `type Nested<Item> = Item | readonly Nested<Item>[];

function* visitAll<Item extends string | number>(nested: Nested<Item>): Generator<Item> {
  if (typeof nested === "object") {
    for (const part of nested) yield* visitAll(part);
  } else {
    yield nested;
  }
}

const route: Nested<string> = ["Car park", ["Ford", ["Summit"]], "Kiosk"];
console.log([...visitAll(route)].join(" > "));
console.log([...visitAll<number>([1, [2, [3, []]]])].reduce((sum, km) => sum + km, 0));`,
      compilerResult: `No errors.`,
      output: `Car park > Ford > Summit > Kiosk
6`,
      note: `The constraint to strings and numbers is deliberate. If Item could be an array itself, nobody could tell whether an array is an item or a list.`
    }
  ]
};

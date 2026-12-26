import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Constraints, blind spots and alternatives`,
  level: `advanced`,
  paragraphs: [
    `A bare infer accepts everything. Often you know more: the captured part has to be a string, or an object with an id. Since TypeScript 4.7 you can say so directly, infer Name extends string. If the candidate does not satisfy the constraint, the false branch applies, and in the true branch the name is known to be a string.`,
    `You should also know the blind spots. For never the whole expression is never, because of distribution. For any the holes receive unknown. Private and protected members cannot be reached with an object pattern. And as shown above, a pattern that fails says nothing.`,
    `That is why a small test belongs beside each helper. Assign a value that must fit and check one that must not. Without tests, a helper that always takes the false branch may go unnoticed for months.`
  ],
  analogy: `"Take whatever is in the drawer" is a risky instruction. "Take the screwdriver from the drawer, and if there is none, call me" can be delegated.`,
  wrongCode: `type Heading<Section> = Section extends { title: infer Title } ? \`# \${Title}\` : never;`,
  compilerError: `index.ts(1,71): error TS2322: Type 'Title' is not assignable to type 'string | number | bigint | boolean | null | undefined'.`,
  code: `type Heading<Section> = Section extends { title: infer Title extends string } ? \`# \${Title}\` : "# untitled";

const chapter = { title: "Low water", pages: 12 } as const;
const numbered = { title: 4 } as const;

const first: Heading<typeof chapter> = "# Low water";
const second: Heading<typeof numbered> = "# untitled";
console.log(first);
console.log(second);`,
  compilerResult: `No errors.`,
  output: `# Low water
# untitled`,
  note: `The number 4 is not a string, so the second section takes the false branch. Whether that is right is up to you: string | number as the constraint would give "# 4".`,
  mistakes: [
    `Leaving out tests because the alias compiles. A pattern that never matches compiles too.`,
    `Building one alias that captures, filters and renames everything. Two small ones can be tested separately.`
  ],
  edgeCases: [
    `Each infer is a small inference run. It becomes noticeable only with deep recursion or unions with hundreds of members.`
  ],
  subsections: [
    {
      heading: `6.1 When brackets are enough`,
      level: `intermediate`,
      paragraphs: [
        `Before you write a pattern, check whether there is a key. A property can be read with T["key"], an array element with T[number], a tuple position with T[0]. That is shorter, it is reported when the key does not exist, and everybody understands it.`,
        `infer remains for function types, type arguments, the end of a tuple, strings, and for inputs that may or may not match.`
      ],
      analogy: `If the cupboard has a door, use it. Taking off the back panel also works.`,
      wrongCode: `interface Voyage {
  ship: string;
  crew: { name: string; rank: number }[];
}

type CrewMember = Voyage extends { crews: (infer Member)[] } ? Member : never;

const bosun: CrewMember = { name: "Ines", rank: 3 };`,
      compilerError: `index.ts(8,7): error TS2322: Type '{ name: string; rank: number; }' is not assignable to type 'never'.`,
      code: `interface Voyage {
  ship: string;
  crew: { name: string; rank: number }[];
}

type CrewMember = Voyage["crew"][number];

const bosun: CrewMember = { name: "Ines", rank: 3 };
const voyage: Voyage = { ship: "Petrel", crew: [bosun, { name: "Tom", rank: 1 }] };
console.log(voyage.crew.sort((a, b) => a.rank - b.rank).map((member) => member.name));`,
      compilerResult: `No errors.`,
      output: `[ 'Tom', 'Ines' ]`,
      note: `The wrong version contains the typo crews. The alias itself compiles without a word and yields never, and the complaint appears only at bosun. With Voyage["crews"] the alias itself would have been marked.`
    },
    {
      heading: `6.2 infer or another type parameter`,
      level: `advanced`,
      paragraphs: [
        `Inside a function signature there is usually a simpler solution. Instead of accepting a whole type and dissecting it, describe the parameter with a type parameter at the interesting place. The compiler infers it from the argument, and the body can be checked without an assertion.`,
        `So the rule of thumb is: type parameters for functions you write, infer for types you receive.`
      ],
      analogy: `If you order the cake yourself, tell the baker what goes in. You only have to analyse the crumbs when somebody else baked it.`,
      wrongCode: `type ItemOf<List> = List extends readonly (infer Item)[] ? Item : never;

function middle<List extends readonly unknown[]>(list: List): ItemOf<List> {
  return list[Math.floor(list.length / 2)];
}`,
      compilerError: `index.ts(4,3): error TS2322: Type 'unknown' is not assignable to type 'ItemOf<List>'.`,
      code: `function middle<Item>(list: readonly Item[]): Item | undefined {
  return list[Math.floor(list.length / 2)];
}

const depths = [4.5, 7.25, 12];
console.log(middle(depths)?.toFixed(1));
console.log(middle(["bow", "mast", "stern"])?.toUpperCase());`,
      compilerResult: `No errors.`,
      output: `7.3
MAST`,
      note: `The simple version also admits honestly that an empty list has no middle.`
    }
  ]
};

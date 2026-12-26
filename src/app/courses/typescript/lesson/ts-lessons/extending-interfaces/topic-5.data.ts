import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Generic interfaces as parents`,
  level: `advanced`,
  paragraphs: [
    `A generic interface can be extended in two ways. You either fill in its parameter, which gives a concrete child, or you give the child a parameter of its own and pass it on. Which one you choose depends on whether the child should still be flexible.`,
    `The compiler substitutes the arguments when it resolves the base. For interface PhotoPage extends Page<Photo>, it looks at the members of Page with Photo in place of T, and copies those down. After that a generic parent behaves like any other parent, including the assignability check.`,
    `You can also add constraints on the way down. A child may demand more of its parameter than the parent did, as long as whatever it passes on satisfies the parent's own constraint.`
  ],
  analogy: `A blank form with the heading "Application for ____" can be printed with the gap filled in, "Application for a parking permit". Or you design a longer form that still has a gap.`,
  wrongCode: `interface Page<T> {
  items: T[];
  next: number | null;
}
interface SearchPage extends Page {
  query: string;
}`,
  compilerError: `index.ts(5,30): error TS2314: Generic type 'Page<T>' requires 1 type argument(s).`,
  code: `interface Page<T> {
  items: T[];
  next: number | null;
}
interface SearchPage<T> extends Page<T> {
  query: string;
}
interface Photo {
  file: string;
}
interface PhotoPage extends Page<Photo> {
  album: string;
}

function status<T>(page: Page<T>): string {
  return \`\${page.items.length} items, \${page.next === null ? "last page" : \`next \${page.next}\`}\`;
}

const coast: PhotoPage = { album: "Coast", items: [{ file: "cliff.webp" }], next: null };
const hits: SearchPage<string> = { query: "salt", items: ["Salt Road", "Salted"], next: 2 };
console.log(coast.album, "-", status(coast));
console.log(hits.query, "-", status(hits));`,
  compilerResult: `No errors.`,
  output: `Coast - 1 items, last page
salt - 2 items, next 2`,
  note: `Name a concrete child only when it adds members or a meaning. If PhotoPage had nothing of its own, Page<Photo> would do.`,
  mistakes: [
    `Leaving out the type argument of the parent. The error is TS2314, and it goes away only when you fill in or pass on a type.`,
    `Adding a parameter to the child and forgetting to pass it on. The child then has a parameter without effect.`
  ],
  edgeCases: [
    `Extending recursive generic types is allowed: interface TreeNode extends HasChildren<TreeNode> compiles, because member types are resolved late.`
  ],
  subsections: [
    {
      heading: `5.1 Tightening the parameter in the child`,
      level: `advanced`,
      paragraphs: [
        `Suppose the parent works for any T, and the child needs T to have an id so that it can offer lookups. Put a constraint on the child's parameter. The parent stays usable for everything else.`,
        `Going the other way fails. If the parent has a constraint, the child has to repeat it or a stricter one, because it passes its T upward and the parent insists.`
      ],
      analogy: `Any courier may deliver within the city. The branch that handles medicine asks for a cooling box in addition. A branch cannot drop the rule that couriers need a phone, when head office requires one.`,
      wrongCode: `interface Repository<T extends { id: number }> {
  all(): T[];
}
interface CachedRepository<T> extends Repository<T> {
  clear(): void;
}`,
      compilerError: `index.ts(4,50): error TS2344: Type 'T' does not satisfy the constraint '{ id: number; }'.`,
      code: `interface Source<T> {
  all(): T[];
}
interface Lookup<T extends { id: number }> extends Source<T> {
  byId(id: number): T | undefined;
}

interface Bench {
  id: number;
  park: string;
}

function createLookup<T extends { id: number }>(rows: T[]): Lookup<T> {
  return {
    all: () => [...rows],
    byId: (id) => rows.find((row) => row.id === id),
  };
}

const benches: Lookup<Bench> = createLookup([
  { id: 1, park: "Rosehill" },
  { id: 2, park: "Canal Side" },
]);
console.log(benches.all().length, benches.byId(2)?.park);`,
      compilerResult: `No errors.`,
      output: `2 Canal Side`,
      note: `Type arguments of the child are checked against its own constraint where you use it, so Lookup<string> is an error at the point of the mistake.`
    },
    {
      heading: `5.2 Self-referencing parents`,
      level: `advanced`,
      paragraphs: [
        `A parent can take the child as its argument, as in interface Version extends Comparable<Version>. It looks circular and is perfectly legal. The parent uses its parameter in a method, and the child says "for me, that parameter is myself".`,
        `You need this when a method takes another object of the same kind. With a non-generic parent the parameter would be the parent type, and you could compare a version with a bus ticket.`
      ],
      analogy: `In a chess league the rule reads "members play other members". Each club fills in its own name, and nobody ends up across the board from a member of the rowing club.`,
      wrongCode: `interface Comparable<T> {
  compareTo(other: T): number;
}
interface Version extends Comparable<Version> {
  major: number;
}

declare const release: Version;
release.compareTo({ busLine: 12 });`,
      compilerError: `index.ts(9,21): error TS2345: Argument of type '{ busLine: number; }' is not assignable to parameter of type 'Version'.
  Object literal may only specify known properties, and 'busLine' does not exist in type 'Version'.`,
      code: `interface Comparable<T> {
  compareTo(other: T): number;
}
interface Version extends Comparable<Version> {
  major: number;
  minor: number;
}

function version(major: number, minor: number): Version {
  return {
    major,
    minor,
    compareTo: (other) => major - other.major || minor - other.minor,
  };
}

function highest<T extends Comparable<T>>(items: T[]): T {
  return items.reduce((best, item) => (item.compareTo(best) > 0 ? item : best));
}

const top = highest([version(2, 9), version(3, 1), version(3, 0)]);
console.log(\`\${top.major}.\${top.minor}\`);`,
      compilerResult: `No errors.`,
      output: `3.1`,
      note: `The constraint T extends Comparable<T> says the same thing in a function. Read it as "any T that can be compared with its own kind".`
    }
  ]
};

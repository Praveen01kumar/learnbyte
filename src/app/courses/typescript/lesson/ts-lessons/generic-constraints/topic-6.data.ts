import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Constraints that refer to themselves`,
  level: `advanced`,
  paragraphs: [
    `A type parameter may appear in its own constraint: T extends Ranked<T>. It sounds circular but has a precise meaning. T must have a method that accepts another T. A price can be compared with prices, a date with dates, and not one with the other.`,
    `The compiler resolves it by substitution. It infers T as Price, inserts it in the constraint, and checks whether Price is assignable to Ranked<Price>. At that point nothing is circular any longer. What is not allowed is a constraint that consists of nothing but the parameter, such as T extends T. That gives TS2313.`,
    `This pattern is known as F-bounded polymorphism from the literature. In everyday code you meet it with comparisons, with tree structures and with fluent base classes.`
  ],
  analogy: `A chess club admits people who can play against other members of the club. The rule mentions the club itself, and yet everybody understands at once how to check a newcomer.`,
  wrongCode: `interface Ranked<Other> {
  outranks(other: Other): boolean;
}

function highest<Entry extends Ranked<Entry>>(entries: Entry[]): Entry {
  return entries.reduce((best, entry) => (entry.outranks(best) ? entry : best));
}

class Medal {
  constructor(readonly grams: number) {}
  outranks(other: string): boolean {
    return this.grams > other.length;
  }
}
highest([new Medal(40), new Medal(55)]);`,
  compilerError: `index.ts(15,10): error TS2322: Type 'Medal' is not assignable to type 'Ranked<Medal>'.
  Types of property 'outranks' are incompatible.
    Type '(other: string) => boolean' is not assignable to type '(other: Medal) => boolean'.
      Types of parameters 'other' and 'other' are incompatible.
        Type 'Medal' is not assignable to type 'string'.
index.ts(15,25): error TS2322: Type 'Medal' is not assignable to type 'Ranked<Medal>'.`,
  code: `interface Ranked<Other> {
  outranks(other: Other): boolean;
}

function highest<Entry extends Ranked<Entry>>(entries: Entry[]): Entry {
  return entries.reduce((best, entry) => (entry.outranks(best) ? entry : best));
}

class Medal implements Ranked<Medal> {
  constructor(readonly club: string, readonly grams: number) {}
  outranks(other: Medal): boolean {
    return this.grams > other.grams;
  }
}

console.log(highest([new Medal("Delft", 40), new Medal("Ghent", 55)]).club);`,
  compilerResult: `No errors.`,
  output: `Ghent`,
  note: `If a compare function as an argument does the job, take that. The recursive constraint pays off when comparison is a natural property of the type and many functions need it.`,
  mistakes: [
    `Writing T extends Ranked<unknown> to avoid the recursion. Then every T would have to be comparable with anything at all.`,
    `Nesting recursive constraints several levels deep in application code. Error messages become very long and hardly anyone can maintain them.`
  ],
  edgeCases: [
    `Deep recursion costs compile time. If you see TS2589, "Type instantiation is excessively deep and possibly infinite", simplify the constraint instead of silencing it.`
  ],
  subsections: [
    {
      heading: `6.1 Trees with uniform nodes`,
      level: `advanced`,
      paragraphs: [
        `Trees are natural candidates: a node whose children are nodes of the same type. You could require T extends { children: T[] }. For literals that is unnecessarily strict, because each level of a literal has a slightly different type, and a leaf without children fails.`,
        `A function that returns the children solves this without recursion in the constraint. The type parameter then describes the node, and the shape of the tree is up to the caller. This also covers trees with children stored as parts, replies or subfolders.`
      ],
      analogy: `To count everybody in a family tree you do not need a special kind of family tree. You need someone who answers one question for each person: who are your children?`,
      wrongCode: `function countNodes<Node extends { children: Node[] }>(node: Node): number {
  return node.children.reduce((sum, child) => sum + countNodes(child), 1);
}

countNodes({ name: "Ground floor", children: [{ name: "Hall A" }] });`,
      compilerError: `index.ts(5,47): error TS2741: Property 'children' is missing in type '{ name: string; }' but required in type '{ name: string; children: { name: string; }[]; }'.`,
      code: `function walk<Node>(root: Node, childrenOf: (node: Node) => readonly Node[], visit: (node: Node, depth: number) => void): void {
  const step = (node: Node, depth: number): void => {
    visit(node, depth);
    for (const child of childrenOf(node)) step(child, depth + 1);
  };
  step(root, 0);
}

interface Area {
  name: string;
  parts?: Area[];
}

const ground: Area = { name: "Ground floor", parts: [{ name: "Hall A", parts: [{ name: "Showcase 3" }] }, { name: "Shop" }] };
walk(ground, (area) => area.parts ?? [], (area, depth) => console.log("  ".repeat(depth) + "- " + area.name));`,
      compilerResult: `No errors.`,
      output: `- Ground floor
  - Hall A
    - Showcase 3
  - Shop`,
      note: `A constraint asks the type to have a particular shape. A callback asks the caller to explain the shape. The second is often friendlier.`
    },
    {
      heading: `6.2 Refusing extra properties`,
      level: `advanced`,
      paragraphs: [
        `Structural typing accepts objects with more members than needed. Occasionally you want the opposite, for instance when an object is written to a database and unknown columns cause an error. The excess property check only helps with fresh literals.`,
        `A parameter can restrict itself in its own type. The additional keys are Exclude<keyof T, keyof Shape>, and requiring never for those makes any object with extras unassignable.`
      ],
      analogy: `The customs form does not only ask what you have to declare. It also has a line saying "nothing else", and you sign that too.`,
      wrongCode: `interface ExhibitRow {
  code: string;
  floor: number;
}

function insertRow<Row extends ExhibitRow>(row: Row & Record<Exclude<keyof Row, keyof ExhibitRow>, never>): string {
  return \`insert \${row.code}\`;
}

const fromForm = { code: "E-7", floor: 2, comment: "check lighting" };
insertRow(fromForm);`,
      compilerError: `index.ts(11,11): error TS2345: Argument of type '{ code: string; floor: number; comment: string; }' is not assignable to parameter of type '{ code: string; floor: number; comment: string; } & Record<"comment", never>'.
  Type '{ code: string; floor: number; comment: string; }' is not assignable to type 'Record<"comment", never>'.
    Types of property 'comment' are incompatible.
      Type 'string' is not assignable to type 'never'.`,
      code: `interface ExhibitRow {
  code: string;
  floor: number;
}

function insertRow<Row extends ExhibitRow>(row: Row & Record<Exclude<keyof Row, keyof ExhibitRow>, never>): string {
  return \`insert (\${Object.keys(row).join(", ")}) for \${row.code}\`;
}

const fromForm = { code: "E-7", floor: 2, comment: "check lighting" };
const { comment, ...row } = fromForm;

console.log(insertRow(row));
console.log(\`left out: \${comment}\`);`,
      compilerResult: `No errors.`,
      output: `insert (code, floor) for E-7
left out: check lighting`,
      note: `This is a check on what the compiler knows. Properties that are present at runtime but missing from the type get through, so validate data from outside separately.`
    }
  ]
};

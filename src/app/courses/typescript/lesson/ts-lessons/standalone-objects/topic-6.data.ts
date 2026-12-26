import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Object.create and prototypes without classes`,
  level: `advanced`,
  paragraphs: [
    `Every object has a link to another object, its prototype, on which properties are looked up when they are missing on the object itself. Classes set this link for you. Object.create sets it directly: Object.create(base) returns an empty object whose prototype is base.`,
    `That way many objects can share their methods without a class. It is the mechanism classes are built on, and seeing it once helps you understand them.`,
    `From TypeScript's point of view there is a catch. Object.create is declared with the return type any. Everything you do with the result goes unchecked until you give it a type. So wrap the call in a small function with a proper signature, and the any never leaves it.`
  ],
  analogy: `In an office with a shared reference book everybody looks at their own notes first and then on the shelf. Nobody has to own a copy, and a correction in the book is valid for all.`,
  wrongCode: `const birdMethods = {
  describe(this: { species: string }): string {
    return \`a \${this.species.toLowerCase()}\`;
  },
};

const heron = Object.create(birdMethods);
heron.specis = "Heron";
console.log(heron.describe());`,
  compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'toLowerCase')`,
  code: `interface BirdData {
  species: string;
  wingspanCm: number;
}

const birdMethods = {
  describe(this: BirdData): string {
    return \`\${this.species}, \${this.wingspanCm} cm\`;
  },
};

type Bird = BirdData & typeof birdMethods;

function createBird(data: BirdData): Bird {
  return Object.assign(Object.create(birdMethods), data);
}

const heron = createBird({ species: "Heron", wingspanCm: 185 });
const wren = createBird({ species: "Wren", wingspanCm: 15 });
console.log(heron.describe());
console.log(heron.describe === wren.describe, Object.keys(wren));`,
  compilerResult: `No errors.`,
  output: `Heron, 185 cm
true [ 'species', 'wingspanCm' ]`,
  note: `Both birds use the same describe function, just as class instances would. If you need this often, write a class. It is shorter and fully checked.`,
  mistakes: [
    `Working with the result of Object.create without annotating it. A typing error remains unnoticed until runtime.`,
    `Changing the prototype of an existing object with Object.setPrototypeOf. That is legal, slow and hard to follow.`
  ],
  edgeCases: [
    `hasOwn returns false for inherited properties, and Object.keys does not list them. for...in does run over enumerable inherited ones.`
  ],
  subsections: [
    {
      heading: `6.1 Defaults through the prototype chain`,
      level: `advanced`,
      paragraphs: [
        `A prototype can hold default values. The new object contains only what differs, and all else is found on the prototype. If you delete the own value, the default becomes visible again. A copy made by spread cannot do that.`,
        `It is an elegant solution for layered settings. But be aware of who will read the object: JSON.stringify and spread ignore the inherited part.`
      ],
      analogy: `A transparent sheet lies on top of the city map. Where you drew something, you see your line, and everywhere else the map shows through. Wipe the sheet and the map is back.`,
      wrongCode: `interface ReaderSettings {
  font: string;
  size: number;
}

const defaults: ReaderSettings = { font: "Serif", size: 16 };

function layer(base: ReaderSettings, own: Partial<ReaderSettings>): ReaderSettings {
  return Object.assign(Object.create(base), own);
}

layer(defaults, { size: "large" });`,
      compilerError: `index.ts(12,19): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `interface ReaderSettings {
  font: string;
  size: number;
}

const defaults: Readonly<ReaderSettings> = { font: "Serif", size: 16 };

function layer(base: Readonly<ReaderSettings>, own: Partial<ReaderSettings>): ReaderSettings {
  return Object.assign(Object.create(base), own);
}

const mine = layer(defaults, { size: 20 });
console.log(mine.font, mine.size);
console.log(JSON.stringify(mine));
Reflect.deleteProperty(mine, "size");
console.log(mine.size);`,
      compilerResult: `No errors.`,
      output: `Serif 20
{"size":20}
16`,
      note: `JSON shows only the size, because the font is inherited. To save the complete settings, name the fields yourself.`
    },
    {
      heading: `6.2 Dictionaries without a prototype`,
      level: `advanced`,
      paragraphs: [
        `An ordinary {} inherits names such as toString and constructor. If you use it as a dictionary with keys from outside, a lookup for "constructor" finds something you never stored. Object.create(null) creates an object without a prototype, and the problem is gone.`,
        `Give it a type at once, such as Record<string, number | undefined>. In new code a Map is usually the better choice, since it has no such special cases and also knows its size.`
      ],
      analogy: `A second-hand cupboard sometimes comes with the previous owner's things in the drawers. If you want to be sure that only your own are in it, buy an empty one.`,
      wrongCode: `const votes: Record<string, number> = {};

function countOf(name: string): number {
  return votes[name] ?? 0;
}

console.log(typeof countOf("constructor"));`,
      compilerError: `No compiler error. At runtime:
function`,
      code: `const votes: Record<string, number | undefined> = Object.create(null);

function vote(name: string): number {
  const next = (votes[name] ?? 0) + 1;
  votes[name] = next;
  return next;
}

vote("Ada");
console.log(vote("Ada"), vote("constructor"));
console.log(Object.keys(votes));`,
      compilerResult: `No errors.`,
      output: `2 1
[ 'Ada', 'constructor' ]`,
      note: `The first version claims to return a number and returns a function. Neither Record nor the return type protects you from what is inherited.`
    }
  ]
};

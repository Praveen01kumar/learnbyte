import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Omit or Pick: designing with exclusion`,
  level: `intermediate`,
  paragraphs: [
    `Technically either can produce the same type today. They differ in what happens tomorrow. Omit is open: whatever gets added to the base is included. Pick is closed: nothing new gets in unless you name it.`,
    `Use Omit when the derived type should follow the base, as with the input for creating something. A new required column should be asked for in the form. Use Pick when the derived type is a promise to someone outside, for example an API response, a log line or an export.`,
    `Count the keys too, though only as a second argument. Omitting nine of eleven properties is hard to read, because the reader has to subtract. Then again, picking nine of eleven is no better. If neither is short, split the base type into parts that have names.`
  ],
  analogy: `A tour group either gets "every room except the vault" or "the hall, the library and the garden". Once the palace adds a treasure chamber, the first group will walk right in.`,
  wrongCode: `interface Employee {
  name: string;
  desk: string;
  salary: number;
}

type DirectoryEntry = Omit<Employee, "salary">;
const entry: DirectoryEntry = { name: "Bea", desk: "2.14", salary: 4100 };`,
  compilerError: `index.ts(8,60): error TS2322: Type '{ name: string; desk: string; salary: number; }' is not assignable to type 'DirectoryEntry'.
  Object literal may only specify known properties, and 'salary' does not exist in type 'DirectoryEntry'.`,
  code: `interface Employee {
  name: string;
  desk: string;
  salary: number;
  bonus: number;
}

type OpenEntry = Omit<Employee, "salary">;
type ClosedEntry = Pick<Employee, "name" | "desk">;

const open: OpenEntry = { name: "Bea", desk: "2.14", bonus: 900 };
const closed: ClosedEntry = { name: "Bea", desk: "2.14" };
console.log(Object.keys(open).join(), "|", Object.keys(closed).join());`,
  compilerResult: `No errors.`,
  output: `name,desk,bonus | name,desk`,
  note: `bonus was added after both types were written. OpenEntry took it over without anybody deciding that it should be in the directory.`,
  mistakes: [
    `Choosing by number of characters. Two years later that saves nobody any time.`,
    `Stacking an Omit on an Omit on an Omit through several files. Every reader has to walk the whole chain.`
  ],
  edgeCases: [
    `For very large generated types, thousands of properties, Omit makes the compiler build a new mapped type each time. Name the result and reuse it.`
  ],
  subsections: [
    {
      heading: `6.1 Splitting the base instead of subtracting`,
      level: `intermediate`,
      paragraphs: [
        `If you find yourself omitting the same three fields everywhere, the base type is probably two things glued together. Define the small one first, then build the full type from it. An intersection or an extends adds where Omit subtracts, and addition is easier to read.`
      ],
      analogy: `It is simpler to sell a sandwich and offer cheese as an extra than to sell a cheese sandwich and let everybody ask for it without.`,
      wrongCode: `interface LessonFields {
  title: string;
  minutes: number;
}

interface StoredLesson extends LessonFields {
  id: number;
  revision: number;
}

const stored: StoredLesson = { title: "Knots", minutes: 20 };`,
      compilerError: `index.ts(11,7): error TS2739: Type '{ title: string; minutes: number; }' is missing the following properties from type 'StoredLesson': id, revision`,
      code: `interface LessonFields {
  title: string;
  minutes: number;
}

interface StoredLesson extends LessonFields {
  id: number;
  revision: number;
}

function store(fields: LessonFields, previous?: StoredLesson): StoredLesson {
  return { ...fields, id: previous?.id ?? 1, revision: (previous?.revision ?? 0) + 1 };
}

const draft = store({ title: "Knots", minutes: 20 });
console.log(store({ title: "Knots and hitches", minutes: 25 }, draft));`,
      compilerResult: `No errors.`,
      output: `{ title: 'Knots and hitches', minutes: 25, id: 1, revision: 2 }`,
      note: `Keep Omit for types you do not own, or for one-off differences. For your own core types, build upwards.`
    },
    {
      heading: `6.2 Generic functions that omit`,
      level: `advanced`,
      paragraphs: [
        `A generic factory that takes Omit<T, "id"> and returns T runs into TS2322. The object you build is the omitted part plus an id, and it has everything the constraint asks for. Still, T could be a more specific type, for instance one in which id may only be 7.`,
        `Turn the generic around: let T be the part without the id and return T & { id: number }. The compiler can follow that, and callers get the same result.`
      ],
      analogy: `Promising "I will finish any house you start, exactly as you imagined it" is risky. "Give me your house and I add a mailbox" is a promise you can keep.`,
      wrongCode: `let counter = 0;

function create<T extends { id: number }>(input: Omit<T, "id">): T {
  counter += 1;
  return { ...input, id: counter };
}`,
      compilerError: `index.ts(5,3): error TS2322: Type 'Omit<T, "id"> & { id: number; }' is not assignable to type 'T'.
  'Omit<T, "id"> & { id: number; }' is assignable to the constraint of type 'T', but 'T' could be instantiated with a different subtype of constraint '{ id: number; }'.`,
      code: `let counter = 0;

function create<T extends object>(input: T): T & { id: number } {
  counter += 1;
  return { ...input, id: counter };
}

interface Bike {
  id: number;
  frame: string;
  gears: number;
}

const newBike: Omit<Bike, "id"> = { frame: "steel", gears: 8 };
const bike: Bike = create(newBike);
console.log(bike);`,
      compilerResult: `No errors.`,
      output: `{ frame: 'steel', gears: 8, id: 1 }`,
      note: `Omit still has its place here, at the call site with a concrete type. Inside generics, adding is easier on the compiler than subtracting.`
    }
  ]
};

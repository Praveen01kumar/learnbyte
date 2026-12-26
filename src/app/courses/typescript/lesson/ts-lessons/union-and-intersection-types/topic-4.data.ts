import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. When a combination collapses`,
  level: `intermediate`,
  paragraphs: [
    `Not every combination yields something useful. The compiler simplifies the result where it can, and three outcomes come up again and again: never, a wider type that swallows the rest, and an object that nobody can create.`,
    `string & number becomes never, because no value is both. "open" & string becomes "open", because the literal is already part of string. In the other direction, "open" | string becomes string, and the literal is gone. So unions drift towards the widest member, intersections towards the narrowest.`,
    `For object types TypeScript looks further. If a property with literal types conflicts, as in { kind: "a" } & { kind: "b" }, the whole object becomes never. If the conflict is between wide types such as string and number, only the property becomes never and the object type seems normal until you try to create a value.`
  ],
  analogy: `Mixing "any colour" with "blue" gives any colour, if either will do. If both conditions must hold, it gives blue. And a wall that has to be entirely blue and entirely white will never be painted.`,
  wrongCode: `type Door = "open" | "closed";
type Lamp = "on" | "off";

const state: Door & Lamp = "open";`,
  compilerError: `index.ts(4,7): error TS2322: Type 'string' is not assignable to type 'never'.`,
  code: `type Permission = "read" | "write" | "share" | "delete";
type Safe = "read" | "share" | "print";
type SafePermission = Permission & Safe;

const granted: SafePermission[] = ["read", "share"];
const isSafe = (permission: Permission): permission is SafePermission =>
  granted.some((entry) => entry === permission);

const wanted: Permission[] = ["read", "delete", "share"];
console.log(wanted.filter(isSafe));`,
  compilerResult: `No errors. SafePermission is "read" | "share", the literals that occur in both unions.`,
  output: `[ 'read', 'share' ]`,
  note: `For unions of literals the picture of overlapping circles is exactly right. Intersection really gives the common members there.`,
  mistakes: [
    `Adding string to a union of literals to allow "anything else". The literals disappear from the type and from autocomplete.`,
    `Ignoring a type that shows as never in the editor. It almost always means that two parts contradict each other.`
  ],
  edgeCases: [
    `The trick "small" | "large" | (string & {}) keeps autocomplete for the literals and still accepts every string. It relies on the compiler not simplifying string & {}.`
  ],
  subsections: [
    {
      heading: `4.1 never, unknown and any in combinations`,
      level: `intermediate`,
      paragraphs: [
        `never is the empty set. In a union it vanishes, and in an intersection it wins. unknown is the set of everything, so it behaves the other way round: it wins in a union and vanishes in an intersection. Together they work like zero and one in arithmetic.`,
        `This is more than trivia. Conditional types filter unions by returning never for members they want to remove, and it works because never leaves no trace.`,
        `any is the exception to every rule. It takes over in both, apart from any & never, which is never.`
      ],
      analogy: `Adding an empty basket to your shopping changes nothing. Being allowed to buy only what is in an empty basket means going home without anything.`,
      wrongCode: `type Extra = never;
type Topping = "nuts" | "honey" | Extra;
type Impossible = Topping & Extra;

const topping: Topping = "honey";
const nothing: Impossible = topping;`,
      compilerError: `index.ts(6,7): error TS2322: Type 'string' is not assignable to type 'never'.`,
      code: `type OnlyText<T> = T extends string ? T : never;
type Cell = "id" | 42 | "name" | false;
type TextCell = OnlyText<Cell>;

type Meta = unknown & { rows: number };

const headers: TextCell[] = ["id", "name"];
const meta: Meta = { rows: 3 };
console.log(headers.join(","), meta.rows);`,
      compilerResult: `No errors. OnlyText turns 42 and false into never, and never disappears from the union.`,
      output: `id,name 3`,
      note: `If a generic type gives you never where you expected an object, check whether an empty union went in.`
    },
    {
      heading: `4.2 Conflicts that hide until later`,
      level: `advanced`,
      paragraphs: [
        `Conflicting wide types are the more dangerous sort. The alias compiles, functions that take it compile, and only the person who tries to create a value runs into a wall. The message says that something is not assignable to never, which does not point at the cause.`,
        `An interface with extends reports the same conflict immediately at the declaration. That is a good reason to prefer extends for plain object types.`
      ],
      analogy: `A job advert asks for "aged under 25" on page one and "at least 30 years old" on page four. The advert gets printed without trouble. Only the applicants notice.`,
      wrongCode: `interface Legacy {
  id: number;
  label: string;
}
interface Modern extends Legacy {
  id: string;
}`,
      compilerError: `index.ts(5,11): error TS2430: Interface 'Modern' incorrectly extends interface 'Legacy'.
  Types of property 'id' are incompatible.
    Type 'string' is not assignable to type 'number'.`,
      code: `interface Legacy {
  id: number;
  label: string;
}
type Modern = Omit<Legacy, "id"> & { id: string };

function upgrade(item: Legacy): Modern {
  return { ...item, id: \`item-\${item.id}\` };
}

const upgraded = upgrade({ id: 31, label: "stool" });
console.log(upgraded.id, upgraded.label);`,
      compilerResult: `No errors.`,
      output: `item-31 stool`,
      note: `Remove the old property with Omit before you add the new one. An intersection adds requirements, it never replaces any.`
    }
  ]
};

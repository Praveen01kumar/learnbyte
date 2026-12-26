import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Combining shapes: extends against the ampersand`,
  level: `intermediate`,
  paragraphs: [
    `Interfaces grow with extends, aliases are combined with &. For members that do not overlap the outcome is the same: an object must have all of them. The difference lies in what happens on a collision, and in when you find out.`,
    `With extends the compiler checks the relation at the declaration. The child must be assignable to the parent, and if it is not, the error appears right there. An intersection makes no such promise. It is a set operation: a value of A & B has to satisfy both sides, however impossible that may be. A string on one side and a number on the other gives a property of type never, with no complaint from the declaration.`,
    `Each behaviour has its use. For building your domain types you want the early check. For mixing types you do not control, or type parameters, only the intersection is flexible enough.`
  ],
  analogy: `Two guests ask for incompatible room temperatures. One receptionist says so at check-in. The other cheerfully writes both on the card, and the problem is discovered at midnight.`,
  wrongCode: `type Sticker = { size: string } & { size: number };

const logo: Sticker = { size: 12 };`,
  compilerError: `index.ts(3,25): error TS2322: Type 'number' is not assignable to type 'never'.`,
  code: `interface Printable {
  file: string;
}
interface Sticker extends Printable {
  sizeMm: number;
}
type Laminated<Item> = Item & { filmMicrons: number };

function laminate<Item extends Printable>(item: Item): Laminated<Item> {
  return { ...item, filmMicrons: 75 };
}

const logo: Sticker = { file: "logo.svg", sizeMm: 60 };
const finished = laminate(logo);
console.log(finished.file, finished.sizeMm, finished.filmMicrons);`,
  compilerResult: `No errors.`,
  output: `logo.svg 60 75`,
  note: `Read the wrong example's error again: it blames the value 12, while the declaration is at fault. When you see "not assignable to type 'never'" on a property, look for two conflicting halves of an intersection.`,
  mistakes: [
    `Replacing extends with & to get rid of TS2430. The declaration goes quiet and the property becomes unusable.`,
    `Expecting the right side of & to override the left, as object spread does. An intersection has no order of precedence for properties.`
  ],
  edgeCases: [
    `An intersection of unions multiplies the alternatives. Two unions with ten members each may produce a hundred combinations for the checker to consider.`
  ],
  subsections: [
    {
      heading: `4.1 Same conflict, two moments`,
      level: `intermediate`,
      paragraphs: [
        `Put the identical mistake into both forms and compare. The interface version fails on the line where you wrote the wrong thing. The alias version compiles and waits.`,
        `In a library this matters even more, since the line where you wrote the wrong thing is in your code, and the place where the alias fails is in the code of whoever uses it.`
      ],
      analogy: `A spell checker underlines the word while you type. A printed poster has the same typo, and you hear about it from a passer-by.`,
      wrongCode: `interface Meeting {
  minutes: number;
}
interface Workshop extends Meeting {
  minutes: string;
}`,
      compilerError: `index.ts(4,11): error TS2430: Interface 'Workshop' incorrectly extends interface 'Meeting'.
  Types of property 'minutes' are incompatible.
    Type 'string' is not assignable to type 'number'.`,
      code: `interface Meeting {
  minutes: number;
}
type BrokenWorkshop = Meeting & { minutes: string };
type Workshop = Omit<Meeting, "minutes"> & { minutes: string };

type IsNever<T> = [T] extends [never] ? true : false;
const brokenIsNever: IsNever<BrokenWorkshop["minutes"]> = true;

const pottery: Workshop = { minutes: "ninety, with a break" };
console.log(brokenIsNever, pottery.minutes);`,
      compilerResult: `No errors. brokenIsNever can only be given the value true, which proves that the property minutes collapsed to never.`,
      output: `true ninety, with a break`,
      note: `Omit repairs the alias version in the same way it repairs an interface. Take the old member out, then put the new one in.`
    },
    {
      heading: `4.2 Mixing both forms in one declaration`,
      level: `intermediate`,
      paragraphs: [
        `An interface can extend an alias for an object type, and an alias can intersect interfaces. You never have to convert existing types before you combine them.`,
        `Only two moves are blocked. An interface cannot extend a union, and it cannot extend an expression written in place, such as A & B. Naming the expression first solves the second case.`
      ],
      analogy: `Metric and imperial spanners can lie in one toolbox. You only get into trouble when you try to use one as the handle of the other.`,
      wrongCode: `type Handmade = { maker: string };
type Dated = { year: number };

interface Vase extends Handmade & Dated {
  glaze: string;
}`,
      compilerError: `index.ts(4,33): error TS1005: ',' expected.
index.ts(4,35): error TS2693: 'Dated' only refers to a type, but is being used as a value here.
index.ts(4,41): error TS1005: ';' expected.
index.ts(5,10): error TS2693: 'string' only refers to a type, but is being used as a value here.`,
      code: `type Handmade = { maker: string };
type Dated = { year: number };

interface Vase extends Handmade, Dated {
  glaze: string;
}
type Signed = Vase & { signature: true };

const vase: Signed = { maker: "Odile", year: 1962, glaze: "celadon", signature: true };
const age = (vaseItem: Dated, now: number): number => now - vaseItem.year;
console.log(\`\${vase.maker}, \${vase.glaze}, \${age(vase, 2027)} years old\`);`,
      compilerResult: `No errors.`,
      output: `Odile, celadon, 65 years old`,
      note: `A comma in the extends list does what the ampersand would have done, and it reports conflicts as a bonus.`
    }
  ]
};

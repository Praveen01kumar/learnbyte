import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Copying and merging with Object.assign`,
  level: `intermediate`,
  paragraphs: [
    `Object.assign copies all own enumerable properties from one or more sources into its first argument and returns that same argument. Later sources overwrite earlier ones. The key word is into: the first object is changed.`,
    `For a new object, the spread syntax { ...defaults, ...changes } has replaced it in most code. It is shorter, never modifies an existing object by accident, and is typed better. The compiler knows that later properties replace earlier ones in a spread. For Object.assign it returns an intersection, so a property with different types on both sides ends up as never.`,
    `Object.assign remains the right tool when you do want to change an existing object, or when you add properties to a function or a class instance.`
  ],
  analogy: `Pouring two jugs into a third, empty one is a spread. Pouring the second jug into the first is assign, and anybody who drinks from the first will taste it.`,
  wrongCode: `const draft = { title: "Untitled", pages: 0 };
const imported = { pages: "twelve" };

const merged = Object.assign({}, draft, imported);
const pages: string = merged.pages;
const spread: number = { ...draft, ...imported }.pages;`,
  compilerError: `index.ts(6,7): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `const defaults = { theme: "light", fontSize: 14 };
const saved = { fontSize: 18 };

const settings = { ...defaults, ...saved };
console.log(settings, defaults.fontSize);

const returned = Object.assign(defaults, saved);
console.log(returned === defaults, defaults.fontSize);`,
  compilerResult: `No errors. The spread leaves defaults untouched, the call to Object.assign changes it.`,
  output: `{ theme: 'light', fontSize: 18 } 14
true 18`,
  note: `In the wrong version merged.pages is accepted as a string only because its type is never, which fits everywhere. The spread version reports the honest type, string, and the error follows.`,
  mistakes: [
    `Calling Object.assign(defaults, options) in a function. After the first call the defaults contain the options of whoever called first.`,
    `Passing more than three sources and trusting the result. The declarations cover up to three, and beyond that the return type is any.`
  ],
  edgeCases: [
    `null and undefined are skipped as sources at runtime. A source property that exists and holds undefined is copied, though, and overwrites a default.`
  ],
  subsections: [
    {
      heading: `3.1 Shallow means one level`,
      level: `intermediate`,
      paragraphs: [
        `Both assign and spread copy the property values. If a value is an object or an array, the copy and the original share it. Change it through one and you see it through the other.`,
        `For nested data you either copy the levels you intend to change, or take a complete copy with structuredClone. That function throws for functions and drops prototypes. In the declarations used here it returns any, so give the variable a type.`
      ],
      analogy: `Photocopying the index card of a library book gives you a second card. There is still only one book, and coffee spilled on it is a problem for both card holders.`,
      wrongCode: `const weekend = { title: "Lakes", stops: ["Como"] };
const longer = { ...weekend, title: "Lakes, five days" };
longer.stops.push("Lugano", "Garda");

console.log(weekend.title, "has", weekend.stops.length, "stops");`,
      compilerError: `No compiler error. At runtime:
Lakes has 3 stops`,
      code: `interface Trip {
  title: string;
  stops: string[];
}

const original: Trip = { title: "Coast", stops: ["Porto"] };

const shallow = { ...original, title: "Coast, extended" };
shallow.stops.push("Lisbon");
console.log(original.title, original.stops);

const deep: Trip = structuredClone(original);
deep.stops.push("Faro");
console.log(original.stops.length, deep.stops.length);`,
      compilerResult: `No errors.`,
      output: `Coast [ 'Porto', 'Lisbon' ]
2 3`,
      note: `Spread also drops readonly: the copy of an object with readonly properties can be assigned to. That is reasonable for the first level and misleading for everything below it.`
    },
    {
      heading: `3.2 Adding members to functions and instances`,
      level: `advanced`,
      paragraphs: [
        `Because Object.assign returns the intersection of target and source, it can build values that a literal cannot. A function with a property attached is one example. A class constructor that takes over a set of validated fields is another.`,
        `In a constructor, though, the compiler does not see which fields were filled. It reports TS2564 for each one that has no initialiser. You have to declare those fields with an exclamation mark or assign them one by one. The second is longer and safer.`
      ],
      analogy: `Handing over a folder with "everything is in there" is quick. Going through the list together takes five minutes longer, and then both of you know that the tax form is missing.`,
      wrongCode: `interface CoachFields {
  line: string;
  seats: number;
}
class Coach {
  line: string;
  seats: number;
  constructor(fields: CoachFields) {
    Object.assign(this, fields);
  }
}`,
      compilerError: `index.ts(6,3): error TS2564: Property 'line' has no initializer and is not definitely assigned in the constructor.
index.ts(7,3): error TS2564: Property 'seats' has no initializer and is not definitely assigned in the constructor.`,
      code: `interface Ruler {
  (cm: number): string;
  unit: string;
}

const show = (cm: number): string => \`\${cm / 100} \${ruler.unit}\`;
const ruler: Ruler = Object.assign(show, { unit: "m" });
console.log(ruler(250));

class Coach {
  readonly line: string;
  readonly seats: number;
  constructor(fields: { line: string; seats: number }) {
    this.line = fields.line;
    this.seats = fields.seats;
  }
}
console.log(Object.assign(new Coach({ line: "N7", seats: 48 }), { driver: "Selma" }).driver);`,
      compilerResult: `No errors.`,
      output: `2.5 m
Selma`,
      note: `The object returned by the last call is still an instance of Coach, now with an additional property that only the returned type knows about.`
    }
  ]
};

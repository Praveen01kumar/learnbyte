import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Advanced object typing: merging, branding, satisfies, signatures and recursion`,
  paragraphs: [
    `The first five topics treated object types as passive descriptions. This one covers the features that let you shape the type system itself: adding members to somebody else's types, telling apparently identical types apart, checking a value without losing its precise type, describing callable and constructible objects, and modelling data that contains itself. They are used less often than the basics but they appear in every serious codebase, usually inside library typings.`,
    `Declaration merging is the starting point. When two declarations of an interface share a name and scope, the compiler combines their members into one type. Inside a module, you reach the global scope through declare global, and you can extend a built-in interface such as Array with a method you attach at runtime. The augmentation is purely a type-level promise: you still have to implement the method, and if you forget, tsc will not notice, because it trusts the declaration.`,
    `A word on checker cost, since this is the advanced topic. Interfaces are resolved by name once and cached, so a long chain of interface extends is cheap. An intersection type is a fresh structure each time and is flattened on demand, so deep or repeated intersections show up in slow builds and in the message Type instantiation is excessively deep and possibly infinite (TS2589). If a type appears in thousands of places, make it an interface. Use --extendedDiagnostics and --generateTrace when you suspect a type is the reason a build is slow.`
  ],
  analogy: `A city's street map is printed by one publisher, but the local council can paste in a new street without reprinting the whole map. Residents see one map with the new street included. Declaration merging is that paste-in sticker: it changes how the map reads without changing the printed book.`,
  wrongCode: `declare global {
  interface Array<T> {
    last(): T | undefined;
  }
}

console.log("script file, not a module");`,
  compilerError: `index.ts(1,9): error TS2669: Augmentations for the global scope can only be directly nested in external modules or ambient module declarations.`,
  code: `export {};

declare global {
  interface Array<T> {
    last(): T | undefined;
  }
}

Array.prototype.last = function <T>(this: T[]): T | undefined {
  return this[this.length - 1];
};

console.log(["Atlas of Rivers", "Salt Roads"].last());`,
  compilerResult: `No errors.`,
  emittedJs: `Array.prototype.last = function () {
    return this[this.length - 1];
};
console.log(["Atlas of Rivers", "Salt Roads"].last());`,
  output: `Salt Roads`,
  note: `The export {} line turns the file into a module, which is the only reason declare global is allowed. In a real project the declaration lives in a .d.ts file, and the runtime assignment in code that runs once at startup.`,
  level: `advanced`,
  mistakes: [
    `Using as to "validate" a value. Writing raw as Isbn or JSON.parse(text) as Thread changes the type without checking the data, so the compiler is now confidently wrong.`,
    `Trusting private as security. The TypeScript private modifier is erased, so anyone can read the field at runtime. Real runtime privacy needs a #field.`,
    `Augmenting built-in prototypes in application code. It affects every library in the process and can clash with a future standard method of the same name.`,
    `Reaching for satisfies when a plain annotation is what you want. If you want the variable widened to the declared type, annotate it; use satisfies when you want the checked, precise type.`
  ],
  edgeCases: [
    `satisfies arrived in TypeScript 4.9, and Angular 16 supports TypeScript 4.9.3 and newer, so you can use it in this site's own code as well as in lessons.`,
    `Branded types cost nothing at runtime, but each brand needs a constructor function or assertion somewhere. Keep those few places small and tested.`,
    `The type-level private modifier makes a class nominal, but also makes it hard to mock or to structurally satisfy from the outside. A #private field has the same effect.`,
    `Recursive aliases such as type Tree = { children: Tree[] } are fine, but a recursive alias that expands without an object boundary can trigger TS2456 or TS2589. Put the recursion inside an object or an array.`
  ],
  subsections: [
    {
      heading: `6.1 Structural versus nominal typing: branded types and private members`,
      paragraphs: [
        `Because TypeScript is structural, two string-based identifiers are the same type to the checker, even if one is an ISBN and the other is a member code. Swap them in a call and nothing complains. A brand adds a phantom property to a primitive: string & { readonly __brand: "Isbn" } is a string that also claims to carry a tag. No value ever has that property at runtime. The tag exists only so that the compiler sees two incompatible types.`,
        `You need one place that creates branded values, normally a function that validates the raw input and then asserts the brand. That function is the only spot where as is acceptable. Classes can become nominal-ish in a related way: if two classes each declare a private or #private member, instances are never assignable to each other, because private members are only compatible when they come from the same declaration. The error text for that case reads "Types have separate declarations of a private property".`
      ],
      analogy: `Two keys can have the identical shape and still open different doors. Putting a coloured plastic cap on each key does not change the metal, but it stops you from walking up to the wrong door with the wrong key. The brand is the coloured cap.`,
      wrongCode: `type Isbn = string & { readonly __brand: "Isbn" };
type MemberCode = string & { readonly __brand: "MemberCode" };

function findBook(isbn: Isbn): string {
  return "book " + isbn;
}

const code = "M-2041" as MemberCode;
console.log(findBook(code));`,
      compilerError: `index.ts(9,22): error TS2345: Argument of type 'MemberCode' is not assignable to parameter of type 'Isbn'.
  Type 'MemberCode' is not assignable to type '{ readonly __brand: "Isbn"; }'.
    Types of property '__brand' are incompatible.
      Type '"MemberCode"' is not assignable to type '"Isbn"'.`,
      code: `type Isbn = string & { readonly __brand: "Isbn" };
type MemberCode = string & { readonly __brand: "MemberCode" };

function asIsbn(raw: string): Isbn {
  if (!/^97[89]-[0-9]-[0-9]{2}-[0-9]{6}-[0-9]$/.test(raw)) {
    throw new Error("bad ISBN: " + raw);
  }
  return raw as Isbn;
}

function findBook(isbn: Isbn): string {
  return "book " + isbn;
}

const code = "M-2041" as MemberCode;
console.log(findBook(asIsbn("978-0-00-000001-7")), code.length);`,
      compilerResult: `No errors.`,
      emittedJs: `function asIsbn(raw) {
    if (!/^97[89]-[0-9]-[0-9]{2}-[0-9]{6}-[0-9]$/.test(raw)) {
        throw new Error("bad ISBN: " + raw);
    }
    return raw;
}
function findBook(isbn) {
    return "book " + isbn;
}
const code = "M-2041";
console.log(findBook(asIsbn("978-0-00-000001-7")), code.length);`,
      output: `book 978-0-00-000001-7 6`,
      note: `In the emitted JavaScript the brand is gone and asIsbn is a plain function. The safety is entirely a compile-time property, so the validation inside asIsbn is what protects runtime data.`,
      level: `advanced`
    },
    {
      heading: `6.2 satisfies and typeof queries on object values`,
      paragraphs: [
        `Annotating a constant with a type checks the value but also widens the variable to that type. If the annotation is a Record with a union value type, every property you read comes back as the whole union, and you have to narrow again. The satisfies operator, introduced in TypeScript 4.9, does the check without changing the inferred type: the object keeps its precise per-property types, while the compiler still verifies it against the target and still reports a misspelled or missing key.`,
        `The result then feeds straight into type-level code. typeof seasonRates gives the exact type of the constant, and keyof typeof seasonRates is the union of its keys. That means a config object can be the single source of truth: you write the data once, and the types that describe it are derived. The flip side is that satisfies is not an assertion. It cannot add properties or change a type, it can only reject.`
      ],
      analogy: `A form checker at a visa counter checks that your documents include everything required, then hands the whole stack back to you unchanged. An annotation would be like the clerk copying your documents onto their own standard sheet and giving you only that sheet.`,
      wrongCode: `const seasonRates: Record<"single" | "double" | "suite", number | number[]> = {
  single: 79,
  double: [112, 98],
  suite: 240,
};

console.log(seasonRates.double.map((rate) => rate * 2));`,
      compilerError: `index.ts(7,32): error TS2339: Property 'map' does not exist on type 'number | number[]'.
  Property 'map' does not exist on type 'number'.`,
      code: `const seasonRates = {
  single: 79,
  double: [112, 98],
  suite: 240,
} satisfies Record<"single" | "double" | "suite", number | number[]>;

type RoomType = keyof typeof seasonRates;
const popular: RoomType = "double";

console.log(seasonRates.double.map((rate) => rate * 2));
console.log(seasonRates.single.toFixed(2), popular);`,
      compilerResult: `No errors.`,
      emittedJs: `const seasonRates = {
    single: 79,
    double: [112, 98],
    suite: 240,
};
const popular = "double";
console.log(seasonRates.double.map((rate) => rate * 2));
console.log(seasonRates.single.toFixed(2), popular);`,
      output: `[ 224, 196 ]
79.00 double`,
      note: `Rename suite to suit in the object and satisfies reports that the key is missing, which is exactly the check you would lose if you dropped the operator and left the object untyped.`,
      level: `advanced`
    },
    {
      heading: `6.3 Call signatures, construct signatures and accessors in object types`,
      paragraphs: [
        `Object types can describe functions. A call signature is an unnamed member written like a parameter list, (title: string): string, and it says "this object can be called". Add named members next to it and you get a function with properties, which is what many libraries export. A construct signature starts with new, as in new (title: string): FilmRecord, and describes anything that can be used with the new operator, which is how you type a class passed as a value.`,
        `Accessors can appear in interfaces and object types too. Writing get stars(): number and set stars(value: number) tells implementers that the property is backed by logic rather than a plain field. TypeScript 5.1 lets the getter and setter have completely unrelated types. In the repo compiler (5.0.4) the getter type must be assignable to the setter type, so keep the two identical for now. A caller sees only a property in either case, and the emitted JavaScript contains none of the declarations.`
      ],
      analogy: `A vending machine has a coin slot you drop money into (calling it) and a label on the front with its location (a plain property). A factory, in contrast, has a gate where raw material goes in and a new product comes out. Call signatures describe the slot, construct signatures describe the factory gate.`,
      wrongCode: `interface Slugger {
  separator: string;
}

const slug: Slugger = Object.assign((title: string) => title.toLowerCase(), { separator: "-" });
console.log(slug("Night Ferry"));`,
      compilerError: `index.ts(6,13): error TS2349: This expression is not callable.
  Type 'Slugger' has no call signatures.`,
      code: `interface Rated {
  title: string;
  get stars(): number;
  set stars(value: number);
}
interface Slugger {
  (title: string): string;
  separator: string;
}
interface RatedConstructor {
  new (title: string): Rated;
}

class Film implements Rated {
  private score = 0;
  constructor(public title: string) {}
  get stars(): number { return this.score; }
  set stars(value: number) { this.score = Math.min(5, value); }
}

const slug: Slugger = Object.assign((text: string) => text.toLowerCase().split(" ").join("-"), { separator: "-" });
const make = (ctor: RatedConstructor, title: string): Rated => new ctor(title);

const film = make(Film, "Night Ferry");
film.stars = 9;
console.log(slug(film.title), slug.separator, film.stars);`,
      compilerResult: `No errors.`,
      output: `night-ferry - 5`,
      note: `Getters and setters declared in an interface are not enforced as accessors by implementers: a plain property that satisfies the type is accepted too.`,
      level: `advanced`
    },
    {
      heading: `6.4 Recursive object types and validating untrusted data`,
      paragraphs: [
        `Some data contains itself: a comment thread whose replies are threads, a folder of folders, a menu of menus. An interface can mention its own name in a property type, so ReviewThread with a replies: ReviewThread[] member is perfectly legal and needs no special syntax. The checker verifies the whole depth of a literal, which means every nested reply must also have its own replies array, down to the leaves.`,
        `All of this stops at the program boundary. JSON arriving from a file, a request or storage is not checked by anything, and JSON.parse returns a loosely typed value that you can silently relabel with an assertion. That is how a wrong shape slips past a type system that only exists at compile time. The honest approach is a type guard, a function with a value is T return type that actually inspects the data and walks the recursion itself. The snippet below uses unknown on purpose, because incoming data is untrusted; the previous lessons cover unknown in depth.`
      ],
      analogy: `Russian nesting dolls are checked from the outside in: each doll must be a proper doll, and so must the one inside it. A customs officer who only inspects the outermost doll and trusts the label for the rest will eventually let something unexpected through.`,
      wrongCode: `interface ReviewThread {
  author: string;
  text: string;
  replies: ReviewThread[];
}

const thread: ReviewThread = {
  author: "Dev",
  text: "Loved it",
  replies: [{ author: "Mei", text: "Same" }],
};`,
      compilerError: `index.ts(10,13): error TS2741: Property 'replies' is missing in type '{ author: string; text: string; }' but required in type 'ReviewThread'.`,
      code: `// unknown is used on purpose: data from outside the program is untrusted.
interface ReviewThread {
  author: string;
  text: string;
  replies: ReviewThread[];
}

function isReviewThread(value: unknown): value is ReviewThread {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.author === "string" &&
    typeof row.text === "string" &&
    Array.isArray(row.replies) &&
    row.replies.every(isReviewThread)
  );
}

function countReplies(thread: ReviewThread): number {
  return thread.replies.reduce((sum, reply) => sum + 1 + countReplies(reply), 0);
}

const body = '{"author":"Dev","text":"Loved it","replies":[{"author":"Mei","text":"Same","replies":[]}]}';
const parsed: unknown = JSON.parse(body);
console.log(isReviewThread(parsed) ? countReplies(parsed) : "rejected");`,
      compilerResult: `No errors.`,
      output: `1`,
      note: `A type guard is only as good as the checks inside it. If you forget a field in the guard, the compiler will happily trust your forgetfulness.`,
      level: `advanced`
    }
  ]
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Type aliases and interfaces: giving a shape a name`,
  paragraphs: [
    `Inline object types stop being pleasant the second time you need them. A type alias or an interface lets you write the shape once, give it a name such as Book or Member, and then use that name everywhere you would otherwise paste the braces. Error messages get shorter, signatures get readable, and a change to the shape happens in exactly one place.`,
    `Both features create a name for an object type. A type alias is a general-purpose label: it can name an object type, but also a union, a tuple, a function type or a primitive. An interface is narrower. It only ever describes an object-like shape, and in return it can be reopened and added to, and it carries a few checker optimisations. For plain object shapes the two behave almost identically in everyday code, which is why the choice trips people up more than it should.`,
    `Syntactically an alias is type Book = { ... } with an equals sign, and an interface is interface Book { ... } with no equals sign. Neither exists in the emitted JavaScript, so you cannot pass them to a function, compare against them, or create instances from them. They are names for the compiler, and that is all. This topic covers how to declare both, where they genuinely differ, how to pick, and how classes promise to follow an interface.`
  ],
  analogy: `A printing shop keeps template files: Invoice, Business Card, Flyer. Nobody carries around the template when delivering the order, it only shapes how the final prints are laid out. Naming a shape is making a template, and the template never ships with the product.`,
  wrongCode: `interface Book {
  isbn: string;
  title: string;
  pages: number;
}

function describeBook(book: Book): string {
  return book.title + " (" + book.pages + " pages)";
}

console.log(describeBook({ isbn: "978-0-00-000001-7", title: "Atlas of Rivers" }));`,
  compilerError: `index.ts(11,26): error TS2345: Argument of type '{ isbn: string; title: string; }' is not assignable to parameter of type 'Book'.
  Property 'pages' is missing in type '{ isbn: string; title: string; }' but required in type 'Book'.`,
  code: `interface Book {
  isbn: string;
  title: string;
  pages: number;
}

type Member = { id: number; fullName: string; borrowed: Book[] };

function describeBook(book: Book): string {
  return book.title + " (" + book.pages + " pages)";
}

function newMember(id: number, fullName: string): Member {
  return { id, fullName, borrowed: [] };
}

const atlas: Book = { isbn: "978-0-00-000001-7", title: "Atlas of Rivers", pages: 412 };
const reader = newMember(7, "Dana Whitfield");
reader.borrowed.push(atlas);
console.log(describeBook(atlas), "->", reader.fullName, reader.borrowed.length);`,
  compilerResult: `No errors.`,
  emittedJs: `function describeBook(book) {
    return book.title + " (" + book.pages + " pages)";
}
function newMember(id, fullName) {
    return { id, fullName, borrowed: [] };
}
const atlas = { isbn: "978-0-00-000001-7", title: "Atlas of Rivers", pages: 412 };
const reader = newMember(7, "Dana Whitfield");
reader.borrowed.push(atlas);
console.log(describeBook(atlas), "->", reader.fullName, reader.borrowed.length);`,
  output: `Atlas of Rivers (412 pages) -> Dana Whitfield 1`,
  note: `Open the emitted JavaScript next to the TypeScript: Book and Member are gone, and the functions are ordinary functions. Anything that only exists as a type cannot be checked at runtime.`,
  level: `beginner`,
  mistakes: [
    `Using a type name as a value. Writing new Movie(), Movie.title or const m = Movie compiles to a reference to a variable that does not exist and tsc reports TS2693.`,
    `Redeclaring a name by accident. Two interfaces with the same name merge silently, so a copy-pasted interface Book in a second file can add properties you did not intend. Two type aliases with the same name fail with TS2300.`,
    `Expecting implements to infer parameter types in the class. It only checks; a method written as lend(memberId) still has an implicit any parameter and fails under strict with TS7006.`,
    `Switching between interface and type in the same codebase with no reason, so readers keep wondering whether the difference is meaningful.`
  ],
  edgeCases: [
    `Script files (no import or export) share one global scope with the DOM typings. Writing interface Location or interface Comment in such a file merges with the built-in type of that name. Add export {} to make the file a module and the clash disappears.`,
    `A class can implement an object type alias, but not a union alias. A union has no statically known members, so tsc reports TS2422.`,
    `Interfaces are slightly cheaper for the checker when you build large hierarchies, because their members are resolved once and cached by name. For a typical application you will not measure the difference.`
  ],
  subsections: [
    {
      heading: `2.1 Naming a shape with type and with interface`,
      paragraphs: [
        `Declare an alias with the type keyword, an equals sign and any type expression on the right. Declare an interface with the interface keyword and a body of members. From then on, the name works in every place a type can go: variable annotations, parameters, return types, array element types and generics. Type aliases can also name array types, which gives you a readable label for a collection.`,
        `Naming shapes pays off in reading as much as in checking. A signature like addMovie(list: MovieList, movie: Movie): MovieList tells the story in one line. The same signature with three inline shapes buries the story in braces. Names also make error messages shorter, because tsc prints the name instead of unfolding the whole structure.`
      ],
      analogy: `Calling a set of documents "the visa pack" saves you reading the checklist aloud every time a colleague asks what to bring to the embassy. Everyone knows what is in the pack because the list was written once.`,
      wrongCode: `interface Movie {
  title: string;
  year: number;
}

const sample = new Movie("Harbour Lights", 1994);`,
      compilerError: `index.ts(6,20): error TS2693: 'Movie' only refers to a type, but is being used as a value here.`,
      code: `interface Movie {
  title: string;
  year: number;
  rating: number;
}

type MovieList = Movie[];

function addMovie(list: MovieList, movie: Movie): MovieList {
  return [...list, movie];
}

let catalogue: MovieList = [];
catalogue = addMovie(catalogue, { title: "Harbour Lights", year: 1994, rating: 4.1 });
catalogue = addMovie(catalogue, { title: "Night Ferry", year: 2008, rating: 3.7 });
console.log(catalogue.map((film) => film.title).join(", "));`,
      compilerResult: `No errors.`,
      output: `Harbour Lights, Night Ferry`,
      note: `Movie describes values; it is not a constructor. To create objects you write object literals (or a class, if you want one) and annotate them with the name.`,
      level: `beginner`
    },
    {
      heading: `2.2 What only an interface can do, and what only a type can do`,
      paragraphs: [
        `Interfaces can be declared more than once, and the compiler merges the declarations into one shape. That is called declaration merging. It is how libraries let you add fields to their types, and it is also how a careless duplicate name changes a type without a warning. A type alias refuses the second declaration and reports TS2300, Duplicate identifier.`,
        `Aliases can name things that interfaces cannot. A union such as "pending" | "confirmed" | "cancelled" has no interface form, nor do tuples or primitives. Mapped types, the { [K in Keys]: ... } construct, also produce an alias. In the other direction, interfaces get cleaner extends clauses and merge, while an alias combines shapes with the intersection operator. We compare extends with & properly in topic 5.`
      ],
      analogy: `A guest book at a hotel lets any number of staff add pages over time, and the whole book reads as one record. A laminated menu card is printed once and cannot be added to. Interfaces behave like the guest book, aliases like the laminated card.`,
      wrongCode: `type Booking = { guest: string };
type Booking = { nights: number };

const stay: Booking = { guest: "Ines Duarte", nights: 3 };`,
      compilerError: `index.ts(1,6): error TS2300: Duplicate identifier 'Booking'.
index.ts(2,6): error TS2300: Duplicate identifier 'Booking'.`,
      code: `interface Booking {
  guest: string;
}
interface Booking {
  nights: number;
}

type BookingStatus = "pending" | "confirmed" | "cancelled";
type StatusFlags = { [S in BookingStatus]: boolean };

const stay: Booking = { guest: "Ines Duarte", nights: 3 };
const flags: StatusFlags = { pending: false, confirmed: true, cancelled: false };
console.log(stay, flags);`,
      compilerResult: `No errors.`,
      emittedJs: `const stay = { guest: "Ines Duarte", nights: 3 };
const flags = { pending: false, confirmed: true, cancelled: false };
console.log(stay, flags);`,
      output: `{ guest: 'Ines Duarte', nights: 3 } { pending: false, confirmed: true, cancelled: false }`,
      note: `Merging is the reason you must be careful with generic names in scripts: a second interface Booking in any file of the same global scope becomes part of this one.`,
      level: `beginner`
    },
    {
      heading: `2.3 Which one should you use? Readability, error text and a house rule`,
      paragraphs: [
        `Here is a recommendation you can defend in a code review: use interface for the object shapes of your domain (a Book, a Booking, a UserProfile), and use type for everything that is not a plain object shape, such as unions, tuples, function types and mapped types. If your team prefers type for everything, that is a fine rule too. What matters is that the rule is written down and the codebase follows it.`,
        `The practical gain from naming shows up in error text. A parameter annotated with an inline shape makes tsc spell out the whole structure twice in the message, and nested shapes make it worse. With a named type the same mistake is a single short line. You do not need a benchmark to see that the second message is easier to act on. Hover tooltips tell the same story: a name is quick to scan, a pasted structure is not.`
      ],
      analogy: `Asking for "the standard room" at the front desk takes one breath. Reading out the dimensions, bed type and bathroom layout every time you book would cost you the queue. The name is shared shorthand.`,
      wrongCode: `function priceFor(room: { number: number; floor: number; rate: number }, nights: number): number {
  return room.rate * nights;
}

console.log(priceFor({ number: 12 }, 3));`,
      compilerError: `index.ts(5,22): error TS2345: Argument of type '{ number: number; }' is not assignable to parameter of type '{ number: number; floor: number; rate: number; }'.
  Type '{ number: number; }' is missing the following properties from type '{ number: number; floor: number; rate: number; }': floor, rate`,
      code: `interface RoomQuote {
  number: number;
  floor: number;
  rate: number;
}

function priceFor(room: RoomQuote, nights: number): number {
  return room.rate * nights;
}

console.log(priceFor({ number: 12, floor: 2, rate: 95 }, 3));`,
      compilerResult: `No errors.`,
      output: `285`,
      note: `With the named version the same mistake reads: Argument of type '{ number: number; }' is not assignable to parameter of type 'RoomQuote'. That is the whole message, and it ends with a name you can search for.`,
      level: `intermediate`
    },
    {
      heading: `2.4 Classes that implement an interface, and what survives to JavaScript`,
      paragraphs: [
        `A class can promise to follow a shape with implements. The compiler checks that every property and method in the interface exists on the class instance, with compatible types, and reports TS2420 if something is missing. It is a contract check, nothing more: the class does not inherit anything, and the method parameters are not inferred from the interface.`,
        `Because interfaces are erased, the emitted class contains only the class body. Nothing in the output says the class implemented anything, so you cannot ask an object at runtime whether it is Lendable. If you need that kind of runtime test you write a type guard (a function that inspects the object) or use a class check with instanceof. The static side of a class, including its constructor, is not checked by implements either.`
      ],
      analogy: `A driving school promises that every car it uses has dual controls. An inspector checks the cars once, at the depot. During the lesson, nobody asks the car to prove it was inspected; the promise only mattered up front.`,
      wrongCode: `interface Lendable {
  isbn: string;
  lend(memberId: number): string;
}

class PaperBook implements Lendable {
  isbn = "978-0-00-000002-4";
}`,
      compilerError: `index.ts(6,7): error TS2420: Class 'PaperBook' incorrectly implements interface 'Lendable'.
  Property 'lend' is missing in type 'PaperBook' but required in type 'Lendable'.`,
      code: `interface Lendable {
  isbn: string;
  lend(memberId: number): string;
}

class PaperBook implements Lendable {
  constructor(public isbn: string, private copies: number) {}

  lend(memberId: number): string {
    if (this.copies === 0) return "no copies left for member " + memberId;
    this.copies -= 1;
    return "lent " + this.isbn + " to member " + memberId;
  }
}

const book: Lendable = new PaperBook("978-0-00-000002-4", 1);
console.log(book.lend(12));
console.log(book.lend(13));`,
      compilerResult: `No errors.`,
      emittedJs: `class PaperBook {
    isbn;
    copies;
    constructor(isbn, copies) {
        this.isbn = isbn;
        this.copies = copies;
    }
    lend(memberId) {
        if (this.copies === 0)
            return "no copies left for member " + memberId;
        this.copies -= 1;
        return "lent " + this.isbn + " to member " + memberId;
    }
}
const book = new PaperBook("978-0-00-000002-4", 1);
console.log(book.lend(12));
console.log(book.lend(13));`,
      output: `lent 978-0-00-000002-4 to member 12
no copies left for member 13`,
      note: `Annotating the variable as Lendable hides the private copies field from the rest of the code. Programming to the interface keeps callers honest about what they can touch.`,
      level: `intermediate`
    }
  ]
};

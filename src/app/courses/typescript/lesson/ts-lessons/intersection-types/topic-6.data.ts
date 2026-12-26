import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Generic building blocks`,
  level: `advanced`,
  paragraphs: [
    `Intersections show their strength with type parameters. A function that adds something to an unknown object cannot name the result otherwise: it takes T and returns T & Added. The caller keeps every property that went in, with its exact type.`,
    `You can chain functions of this kind. Each step adds its part, and the type grows along with the object. Web frameworks use the principle for a request context, in which a login step adds the user and the next step adds the permissions.`,
    `The order matters for the types too. A step that requires a user can only follow a step that provides one, and the compiler checks that for you.`
  ],
  analogy: `On a production line every station fits one part. The paint station only accepts bodies that already have doors. If somebody swaps the stations, the line stops at once and not at the customer's.`,
  wrongCode: `type Request = { path: string };
type WithUser = { user: string };
type WithRole = { role: "admin" | "crew" };

const addRole = <T extends WithUser>(request: T): T & WithRole => ({ ...request, role: "crew" });

const incoming: Request = { path: "/rehearsals" };
console.log(addRole(incoming).role);`,
  compilerError: `index.ts(8,21): error TS2345: Argument of type 'Request' is not assignable to parameter of type 'WithUser'.
  Property 'user' is missing in type 'Request' but required in type 'WithUser'.`,
  code: `type Request = { path: string };
type WithUser = { user: string };
type WithRole = { role: "admin" | "crew" };

const addUser = <T extends Request>(request: T, user: string): T & WithUser => ({ ...request, user });
const addRole = <T extends WithUser>(request: T): T & WithRole => ({
  ...request,
  role: request.user === "stagemanager" ? "admin" : "crew",
});

function handle(request: Request & WithUser & WithRole): string {
  return \`\${request.role} \${request.user} opens \${request.path}\`;
}

const incoming: Request = { path: "/rehearsals" };
console.log(handle(addRole(addUser(incoming, "stagemanager"))));
console.log(handle(addRole(addUser({ path: "/costumes" }, "tailor"))));`,
  compilerResult: `No errors.`,
  output: `admin stagemanager opens /rehearsals
crew tailor opens /costumes`,
  note: `The generic T is the point of it all. With a plain Request as return type, the properties added by earlier steps would be forgotten.`,
  mistakes: [
    `Leaving T unconstrained in a helper that spreads. It compiles, callers may then pass a string or a number, and spreading those does not give what the type promises.`,
    `Returning T & Added while the object already has a property of that name and a different type.`
  ],
  edgeCases: [
    `The compiler accepts { ...request, user } as T & WithUser, although T could contain a user of another type. The type is a little too optimistic in that case.`
  ],
  subsections: [
    {
      heading: `6.1 Classes and interfaces built on intersections`,
      level: `intermediate`,
      paragraphs: [
        `A class can implement an intersection if it has a name. class Stage implements A & B is a syntax error, since only a name may stand there. Either write implements A, B or give the intersection an alias.`,
        `An interface can extend an alias of an intersection as well, provided that it consists of object types. This connects the two styles, so you need not choose one for the whole project.`
      ],
      analogy: `A contract may refer to "the house rules", a document put together from several others. It may not contain a loose pile of pages in place of a title.`,
      wrongCode: `type Bookable = { book(seats: number): string };
type Cleanable = { clean(): string };
type Usable = Bookable & Cleanable;

class Hall implements Usable {
  book(seats: number): string {
    return \`\${seats} booked\`;
  }
}`,
      compilerError: `index.ts(5,7): error TS2420: Class 'Hall' incorrectly implements interface 'Usable'.
  Type 'Hall' is not assignable to type 'Cleanable'.
    Property 'clean' is missing in type 'Hall' but required in type 'Cleanable'.`,
      code: `type Bookable = { book(seats: number): string };
type Cleanable = { clean(): string };
type Usable = Bookable & Cleanable;

class Hall implements Usable {
  #free = 100;
  book(seats: number): string {
    this.#free -= seats;
    return \`\${seats} booked, \${this.#free} free\`;
  }
  clean(): string {
    this.#free = 100;
    return "clean and empty";
  }
}

const hall: Usable = new Hall();
console.log(hall.book(30));
console.log(hall.clean(), "/", hall.book(5));`,
      compilerResult: `No errors.`,
      output: `30 booked, 70 free
clean and empty / 5 booked, 95 free`,
      note: `implements Bookable, Cleanable is the usual form and needs no alias. The alias is useful if the combination has a meaning of its own.`
    },
    {
      heading: `6.2 An envelope for every record`,
      level: `intermediate`,
      paragraphs: [
        `Many types need the same extra data once they have been stored: an id, a version, the name of the person who made the change. A generic alias such as Stored<T> = T & { id: number; version: number } describes that for all of them. The base types stay free of technical details.`,
        `It is useful in the other direction as well. Functions that create something take the plain T, functions that change something take Stored<T>. Nobody can then update a record that was never saved.`
      ],
      analogy: `The archive puts every document into the same kind of folder with a number and a date on the front. What is inside may be a letter or a photograph, and the folder does not care.`,
      wrongCode: `type Stored<T> = T & { id: number; version: number };
type Ticket = { seat: string };

function update(ticket: Stored<Ticket>, seat: string): Stored<Ticket> {
  return { ...ticket, seat, version: ticket.version + 1 };
}

console.log(update({ seat: "D4" }, "D5"));`,
      compilerError: `index.ts(8,20): error TS2345: Argument of type '{ seat: string; }' is not assignable to parameter of type 'Stored<Ticket>'.
  Type '{ seat: string; }' is missing the following properties from type '{ id: number; version: number; }': id, version`,
      code: `type Stored<T> = T & { id: number; version: number };

class Store<T extends object> {
  readonly #rows = new Map<number, Stored<T>>();

  add(value: T): Stored<T> {
    const row = { ...value, id: this.#rows.size + 1, version: 1 };
    this.#rows.set(row.id, row);
    return row;
  }
  update(row: Stored<T>, change: Partial<T>): Stored<T> {
    const next = { ...row, ...change, version: row.version + 1 };
    this.#rows.set(row.id, next);
    return next;
  }
}

const tickets = new Store<{ seat: string; paid: boolean }>();
const first = tickets.add({ seat: "D4", paid: false });
const moved = tickets.update(first, { seat: "D5" });
console.log(moved.id, moved.seat, moved.version, first.seat);`,
      compilerResult: `No errors.`,
      output: `1 D5 2 D4`,
      note: `Pick property names for the envelope that no base type uses. With id in both places you get the overlap rules from earlier.`
    }
  ]
};

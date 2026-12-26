import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. How Awaited works inside`,
  level: `intermediate`,
  paragraphs: [
    `Awaited is an ordinary conditional type in lib.es5.d.ts. Written as steps, it does this. Null and undefined come back as they are. An object with a callable then method is unwrapped: the compiler looks at the first parameter of then, which is the callback for success, takes the type of that callback's first argument, and applies Awaited to it again. Everything else comes back unchanged.`,
    `Notice that the word Promise does not occur in these steps. Awaited looks for a then method, because await does. JavaScript has always cooperated with any object that has a then, so that libraries with their own promise classes could take part.`,
    `The parameter T stands alone in the condition, so the type distributes over unions. That is where the member by member behaviour comes from.`
  ],
  analogy: `A concierge with a rule book: "If the guest has a claim ticket, fetch what it stands for. If that turns out to be another claim ticket, fetch again. If the guest has no ticket, hand over what they are holding."`,
  diagram: `Awaited<T>
  T is null / undefined ?            -> T
  T is an object with then(cb) ?
      cb is a function (value: V) ?  -> Awaited<V>     (go again)
      cb is something else ?         -> never
  otherwise                          -> T`,
  wrongCode: `type Broken = Awaited<{ then(callback: string): void }>;

const value: Broken = "anything";`,
  compilerError: `index.ts(3,7): error TS2322: Type 'string' is not assignable to type 'never'.`,
  code: `type Unwrapped<T> = T extends null | undefined
  ? T
  : T extends object & { then(onDone: infer F, ...rest: infer _): any }
    ? F extends (value: infer V, ...rest: infer _) => any
      ? Unwrapped<V>
      : never
    : T;

type Mine = Unwrapped<Promise<Promise<number>> | null>;
type BuiltIn = Awaited<Promise<Promise<number>> | null>;

const depth: Mine = 12;
const sameDepth: BuiltIn = depth;
const nothing: Mine = null;
console.log(sameDepth, nothing);`,
  compilerResult: `No errors. The rebuilt version and the built-in one agree on this input. The any here belongs to the pattern: it accepts every return type of then.`,
  output: `12 null`,
  note: `You will not write this by hand in a project. Doing it once makes the strange looking error messages about Awaited readable.`,
  mistakes: [
    `Thinking that only the class Promise counts. PromiseLike and any object with a suitable then are unwrapped too.`,
    `Giving a domain object a method called then. Return it from an async function and JavaScript calls that method, thinking it is a promise.`
  ],
  edgeCases: [
    `A then type that refers to itself without end makes the compiler give up with TS2589. You only see that with hand-written recursive thenables.`
  ],
  subsections: [
    {
      heading: `3.1 Thenables from libraries`,
      level: `intermediate`,
      paragraphs: [
        `Query builders are a common example. You chain calls on them, and when you await the builder, the query runs. There is no Promise in sight, only a then method. Awaited reads the row type from it, just as await returns the rows.`
      ],
      analogy: `Not every shop that accepts your voucher belongs to the chain that printed it. What counts is that they know what to do with the voucher.`,
      wrongCode: `class SeatQuery {
  then(done: (rows: { seat: string }[]) => void): void {
    done([{ seat: "B4" }]);
  }
}

type Rows = Awaited<SeatQuery>;
const rows: Rows = { seat: "B4" };`,
      compilerError: `index.ts(8,22): error TS2322: Type '{ seat: string; }' is not assignable to type '{ seat: string; }[]'.
  Object literal may only specify known properties, and 'seat' does not exist in type '{ seat: string; }[]'.`,
      code: `class SeatQuery {
  private limit = 10;

  take(count: number): this {
    this.limit = count;
    return this;
  }

  then(done: (rows: { seat: string }[]) => void): void {
    const all = ["B4", "B5", "C1"].map((seat) => ({ seat }));
    done(all.slice(0, this.limit));
  }
}

type Rows = Awaited<SeatQuery>;

const rows: Rows = await new SeatQuery().take(2);
console.log(rows);`,
      compilerResult: `No errors.`,
      output: `[ { seat: 'B4' }, { seat: 'B5' } ]`,
      note: `Do not design such classes for fun. A normal method called run that returns a promise is easier to follow, and nobody triggers a query by accident.`
    },
    {
      heading: `3.2 Results that may be missing`,
      level: `advanced`,
      paragraphs: [
        `Unions keep their other members. An async lookup typed as Promise<Booking | undefined> unwraps to Booking | undefined, and Promise<Booking> | undefined gives the same. The two are different before the await and identical after it.`,
        `In the second form, calling .then on the value is an error since it may be undefined, but await is fine with it. Awaited describes the state after the await in both cases.`
      ],
      analogy: `"The courier may bring nothing" and "there may be no courier" are different situations this morning. By tonight they look alike: either you have a parcel or you do not.`,
      wrongCode: `interface Reservation {
  table: number;
}

type Lookup = Promise<Reservation | undefined>;

function seat(reservation: Awaited<Lookup>): number {
  return reservation.table;
}`,
      compilerError: `index.ts(8,10): error TS18048: 'reservation' is possibly 'undefined'.`,
      code: `interface Reservation {
  table: number;
}

const book = new Map<string, Reservation>([["Novak", { table: 9 }]]);

async function lookup(name: string) {
  return book.get(name);
}

type Found = NonNullable<Awaited<ReturnType<typeof lookup>>>;

const seat = (reservation: Found): string => \`table \${reservation.table}\`;

for (const name of ["Novak", "Silva"]) {
  const reservation = await lookup(name);
  console.log(name, reservation ? seat(reservation) : "please wait");
}`,
      compilerResult: `No errors.`,
      output: `Novak table 9
Silva please wait`,
      note: `NonNullable goes on the outside. Placed around the promise it would do nothing, because a promise is never null.`
    }
  ]
};

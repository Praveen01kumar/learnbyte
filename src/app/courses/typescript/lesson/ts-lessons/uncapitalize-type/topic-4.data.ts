import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. From an object of getters to a plain record`,
  level: `advanced`,
  paragraphs: [
    `Now the parts come together. Given a type with getter methods, you want a data type whose keys are the field names and whose values are what the getters return. A mapped type with an as clause handles the keys. For the values you ask each method for its return type with infer.`,
    `Read the as clause as a question asked for every member: what should this be called in the result? For getPlatform the answer is platform. For a method like refresh the answer is never, and the member is left out. That filter-and-rename in one step is the reason key remapping was added in 4.1.`,
    `What you gain is a type that follows the library. When a new version adds getCoachCount, your record type has coachCount after the upgrade, and the code that builds the record is pointed out by the compiler.`
  ],
  analogy: `A tour guide answers questions one at a time. Write down each question and answer and you have a leaflet, which people can take home without the guide.`,
  wrongCode: `interface Departure {
  getLine(): string;
  getPlatform(): number;
  refresh(): void;
}

type Snapshot<T> = {
  [K in keyof T as K extends \`get\${infer Rest}\` ? Uncapitalize<Rest> : never]:
    T[K] extends () => infer Value ? Value : never;
};

const board: Snapshot<Departure> = { line: "S7", platform: "4" };`,
  compilerError: `index.ts(12,50): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `interface Departure {
  getLine(): string;
  getPlatform(): number;
  refresh(): void;
}

type Snapshot<T> = {
  [K in keyof T as K extends \`get\${infer Rest}\` ? Uncapitalize<Rest> : never]:
    T[K] extends () => infer Value ? Value : never;
};

function toSnapshot(departure: Departure): Snapshot<Departure> {
  return { line: departure.getLine(), platform: departure.getPlatform() };
}

const live: Departure = { getLine: () => "S7", getPlatform: () => 4, refresh() {} };
console.log(JSON.stringify(toSnapshot(live)));`,
  compilerResult: `No errors.`,
  output: `{"line":"S7","platform":4}`,
  note: `No string & K is needed in this as clause. The condition K extends get... already filters out symbols and numbers.`,
  mistakes: [
    `Writing the snapshot interface by hand next to the getters. The two will differ after the third change.`,
    `Matching methods that need arguments, like getSeat(row: number). The value type above turns into never for them, so filter such members out or handle them on purpose.`
  ],
  edgeCases: [
    `A real get accessor in a class is a property for the type system. keyof lists it as platform, not as getPlatform, and none of this is needed.`
  ],
  subsections: [
    {
      heading: `4.1 Building the snapshot at runtime`,
      level: `advanced`,
      paragraphs: [
        `Writing toSnapshot by hand is fine for three fields. For twenty you want a loop: walk over the members, pick the functions whose name matches the convention, call them, and store the result under the converted name.`,
        `Class methods live on the prototype and are not enumerable, so Object.keys on an instance does not show them. Read the names from the prototype with Object.getOwnPropertyNames instead. This surprises people who tested their loop only with object literals.`
      ],
      analogy: `The staff list on the office door shows who works here. If you look only at who is sitting at a desk right now, you miss everyone in the meeting room.`,
      wrongCode: `type Snapshot<T> = {
  [K in keyof T as K extends \`get\${infer Rest}\` ? Uncapitalize<Rest> : never]:
    T[K] extends () => infer Value ? Value : never;
};

class Coach {
  getSeats(): number {
    return 72;
  }
}

declare function snapshot<T extends object>(source: T): Snapshot<T>;
console.log(snapshot(new Coach()).getSeats);`,
      compilerError: `index.ts(13,35): error TS2339: Property 'getSeats' does not exist on type 'Snapshot<Coach>'.`,
      code: `type Snapshot<T> = {
  [K in keyof T as K extends \`get\${infer Rest}\` ? Uncapitalize<Rest> : never]:
    T[K] extends () => infer Value ? Value : never;
};

function snapshot<T extends object>(source: T): Snapshot<T> {
  const members = source as Record<string, () => string | number>;
  const names = Object.getOwnPropertyNames(Object.getPrototypeOf(source));
  const pairs = names
    .filter((name) => /^get[A-Z]/.test(name))
    .map((name) => [name.charAt(3).toLowerCase() + name.slice(4), members[name]()]);
  return Object.fromEntries(pairs) as Snapshot<T>;
}

class Coach {
  constructor(private readonly rows: number) {}
  getSeats(): number { return this.rows * 4; }
  getQuietZone(): string { return "rows 1-6"; }
  close(): void {}
}

const coach = snapshot(new Coach(18));
console.log(coach.seats, coach.quietZone);
console.log(coach);`,
      compilerResult: `No errors.`,
      output: `72 rows 1-6
{ seats: 72, quietZone: 'rows 1-6' }`,
      note: `The loop sees only the class itself, not its parent classes. For an inheritance chain you would walk up the prototypes and stop before Object.prototype.`
    },
    {
      heading: `4.2 The reverse trip loses information`,
      level: `advanced`,
      paragraphs: [
        `Can you always get back to the original name? Going from platform to getPlatform and back works. Starting with getURL you get uRL, and capitalising that gives URL again, so the round trip works although the middle looks strange. Starting with a field named URL you build getURL, then read back uRL. That is a different name from the one you started with.`,
        `The rule behind it: Capitalize merges url-style and Url-style names into one, and no function can tell afterwards which it was. A type cannot repair that. If the exact names matter, keep a mapping and do not reconstruct them.`
      ],
      analogy: `After you sort the post into "first floor" and "second floor" you can no longer say in which order it arrived. Nobody made a mistake. The order was not written down.`,
      wrongCode: `type GetterName<F extends string> = \`get\${Capitalize<F>}\`;
type FieldName<G extends string> = G extends \`get\${infer Rest}\` ? Uncapitalize<Rest> : never;

const field: FieldName<GetterName<"QRCode">> = "QRCode";`,
      compilerError: `index.ts(4,7): error TS2322: Type '"QRCode"' is not assignable to type '"qRCode"'.`,
      code: `type GetterName<F extends string> = \`get\${Capitalize<F>}\`;
type FieldName<G extends string> = G extends \`get\${infer Rest}\` ? Uncapitalize<Rest> : never;
type Survives<F extends string> = F extends FieldName<GetterName<F>> ? F : never;

type TicketField = "price" | "seatNumber" | "QRCode";
const safe: Survives<TicketField>[] = ["price", "seatNumber"];
const changed: FieldName<GetterName<"QRCode">> = "qRCode";

console.log("safe:", safe.join(", "));
console.log("changed:", changed);`,
      compilerResult: `No errors.`,
      output: `safe: price, seatNumber
changed: qRCode`,
      note: `A type like Survives makes a good compile-time test. Assert that Survives<Fields> covers all your fields and an unlucky name is reported on the day it is added.`
    }
  ]
};

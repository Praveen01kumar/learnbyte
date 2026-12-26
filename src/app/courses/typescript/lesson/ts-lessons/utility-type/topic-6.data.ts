import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Choosing the right one, and knowing when not to`,
  level: `advanced`,
  paragraphs: [
    `Start from what you have and what you want to change. If you have an object type and the fields stay the same, look at the modifier family. If fields appear or disappear, look at Pick, Omit and Record. A union calls for Exclude, Extract or NonNullable. A function, class or promise calls for the readers.`,
    `Then ask whether a relationship really exists. Utilities are right when two types are the same thing seen from different sides. They are wrong when two types just happen to look alike today. A database row and a message to a partner company may share six fields, but you want to be able to change one without the other. Two plain interfaces say that better.`,
    `Readability is the last filter. Errors about a type made of four nested utilities print those four utilities, and the reader has to evaluate them in their head. When the derived version is longer than the plain one, write the plain one.`
  ],
  analogy: `A Swiss army knife is great until you want to saw a plank. The skill is not owning all the blades, it is noticing when to walk to the shed.`,
  diagram: `what do you have?      what should change?        reach for
object type       -->  optional / readonly   -->  Partial Required Readonly
object type       -->  which properties      -->  Pick Omit
list of keys      -->  one value type each   -->  Record
union             -->  fewer members         -->  Exclude Extract NonNullable
function          -->  arguments / result    -->  Parameters ReturnType
class             -->  arguments / instance  -->  ConstructorParameters InstanceType
promise           -->  the value inside      -->  Awaited
string literal    -->  letter case           -->  Uppercase Lowercase Capitalize Uncapitalize`,
  wrongCode: `interface Hive {
  id: string;
  frames: number;
  queenYear?: number;
}

type HiveEdit = Partial<Hive>;

const edit: HiveEdit = { id: "H-3", frames: "ten" };`,
  compilerError: `index.ts(9,37): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `interface Hive {
  readonly id: string;
  frames: number;
  queenYear?: number;
}

type HiveEdit = Partial<Omit<Hive, "id">>;

function applyEdit(hive: Hive, edit: HiveEdit): Hive {
  return { ...hive, ...edit };
}

const hive: Hive = { id: "H-3", frames: 8 };
console.log(applyEdit(hive, { queenYear: 2023 }));`,
  compilerResult: `No errors.`,
  output: `{ id: 'H-3', frames: 8, queenYear: 2023 }`,
  note: `HiveEdit says two things in one line: the id never changes, and everything else may.`,
  mistakes: [
    `Deriving an API response type from a database type because the fields match this month.`,
    `Building a clever chain nobody else on the team can read. A named intermediate type costs one line.`
  ],
  edgeCases: [
    `NoInfer<T> arrived in TypeScript 5.4. It is course only, not usable in this site's code, which compiles with 5.0.`
  ],
  subsections: [
    {
      heading: `6.1 Combining utilities in readable steps`,
      level: `intermediate`,
      paragraphs: [
        `Order matters less than people fear, but naming matters more. Partial<Pick<T, K>> and Pick<Partial<T>, K> give the same shape. What helps the next reader is a name for the result and, for longer chains, one alias per idea.`,
        `An intersection joins the pieces when different fields need different treatment, for example required id plus optional everything else.`
      ],
      analogy: `A recipe says "make the dough, make the filling, assemble". It does not describe a filled pastry in one sentence of eighty words.`,
      wrongCode: `interface Booking {
  id: string;
  guest: string;
  nights: number;
}

type BookingPatch = Pick<Booking, "id"> & Partial<Omit<Booking, "id">>;

const patch: BookingPatch = { nights: 4 };`,
      compilerError: `index.ts(9,7): error TS2322: Type '{ nights: number; }' is not assignable to type 'BookingPatch'.
  Property 'id' is missing in type '{ nights: number; }' but required in type 'Pick<Booking, "id">'.`,
      code: `interface Booking {
  id: string;
  guest: string;
  nights: number;
}

type BookingKey = Pick<Booking, "id">;
type BookingFields = Omit<Booking, "id">;
type BookingPatch = BookingKey & Partial<BookingFields>;

const bookings = new Map<string, Booking>([["B1", { id: "B1", guest: "Rana", nights: 2 }]]);

function update({ id, ...changes }: BookingPatch): Booking | undefined {
  const current = bookings.get(id);
  return current && { ...current, ...changes };
}

console.log(update({ id: "B1", nights: 4 }));
console.log(update({ id: "B9", guest: "Nobody" }));`,
      compilerResult: `No errors.`,
      output: `{ id: 'B1', guest: 'Rana', nights: 4 }
undefined`,
      note: `Each alias answers one question. If a rule changes, you know which line to touch.`
    },
    {
      heading: `6.2 When a plain type or a generic is better`,
      level: `advanced`,
      paragraphs: [
        `Two signs tell you to stop deriving. First, the derived type needs comments to be understood. Second, you keep adding exceptions: omit this, put it back optional, intersect with that. At that point the types are no longer views of each other.`,
        `A generic of your own can be the better tool as well. A page of results is not a Pick of anything. It is a wrapper with a slot, and Page<T> says so.`
      ],
      analogy: `You can describe your house as "the neighbour's, but without the garage, with another roof and one more floor". Or you can hand over a drawing of your house.`,
      wrongCode: `interface CrateRow {
  crate_id: number;
  weight_g: number;
}

type CrateMessage = Pick<CrateRow, "crate_id">;
const outgoing: CrateMessage = { crateId: 12 };`,
      compilerError: `index.ts(7,34): error TS2322: Type '{ crateId: number; }' is not assignable to type 'CrateMessage'.
  Object literal may only specify known properties, but 'crateId' does not exist in type 'CrateMessage'. Did you mean to write 'crate_id'?`,
      code: `interface CrateRow {
  crate_id: number;
  weight_g: number;
}

interface CrateMessage {
  crateId: string;
  kilograms: number;
}

interface Page<T> {
  items: T[];
  total: number;
}

const toMessage = (row: CrateRow): CrateMessage => ({
  crateId: \`CR-\${row.crate_id}\`,
  kilograms: row.weight_g / 1000,
});

const rows: CrateRow[] = [{ crate_id: 12, weight_g: 18500 }];
const page: Page<CrateMessage> = { items: rows.map(toMessage), total: rows.length };
console.log(JSON.stringify(page));`,
      compilerResult: `No errors.`,
      output: `{"items":[{"crateId":"CR-12","kilograms":18.5}],"total":1}`,
      note: `A mapping function between two honest types is easy to test and easy to change. Do not be shy about writing one.`
    }
  ]
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Wrapping content or adding to it`,
  level: `advanced`,
  paragraphs: [
    `There are two ways to give data additional members. Wrapping puts the content into a member of its own: { savedAt, record }. Adding merges both with an intersection: Record & { savedAt }. Both can be generic, and they feel quite different.`,
    `With wrapping there are no name clashes, and the content can be anything, a number or a list too. But every access takes one step more. Adding is convenient for reading, works only for objects, and becomes risky if the content already has a member of the same name.`,
    `APIs that send data usually wrap. Database layers that enrich rows with id and timestamps usually add. Decide per layer and stick to it.`
  ],
  analogy: `You can write the date on the back of a photo or put the photo into an envelope with the date on it. The first is always at hand. The second also works with a photo that has something written on the back already.`,
  wrongCode: `type Saved<Fields extends object> = Fields & { id: number; savedOn: string };

const note: Saved<{ text: string; id: string }> = { text: "Shower 3 leaks", id: 7, savedOn: "2026-05-02" };`,
  compilerError: `index.ts(3,77): error TS2322: Type 'number' is not assignable to type 'never'.`,
  code: `type Saved<Fields extends object> = Fields & { id: number; savedOn: string };
interface Snapshot<Content> {
  takenOn: string;
  content: Content;
}

let lastId = 0;
function save<Fields extends object>(fields: Fields, day: string): Saved<Fields> {
  lastId += 1;
  return { ...fields, id: lastId, savedOn: day };
}

const note = save({ text: "Shower 3 leaks", urgent: true }, "2026-05-02");
const occupancy: Snapshot<number> = { takenOn: "2026-05-02", content: 0.82 };

console.log(note.id, note.text, note.urgent);
console.log(\`\${occupancy.takenOn}: \${occupancy.content * 100}% occupied\`);`,
  compilerResult: `No errors.`,
  output: `1 Shower 3 leaks true
2026-05-02: 82% occupied`,
  note: `With two incompatible id members the intersection demands string & number, and that is never. The error appears where you create the object, not where you define the type.`,
  mistakes: [
    `Combining types without checking for equal names. Use Omit<Fields, "id" | "savedOn"> if the content is not in your hands.`,
    `Wrapping three layers deep, so that readers end up at response.data.data.item.`
  ],
  edgeCases: [
    `Interfaces with extends report contradictory members right at the declaration. Intersections accept them silently and produce never.`
  ],
  subsections: [
    {
      heading: `5.1 Input, stored and changed versions`,
      level: `intermediate`,
      paragraphs: [
        `One record usually exists in several versions: without id before saving, with id afterwards, and partially when it is changed. If you derive the versions from one parameter, they cannot diverge.`,
        `Think of it as a small family of aliases with a common base. Functions of the storage layer can then be written once for all records.`
      ],
      analogy: `A dough, the loaf from the oven and a slice of it are three things, but there is only one recipe.`,
      wrongCode: `interface Stored {
  id: string;
}
type NewOf<Entity extends Stored> = Omit<Entity, "id">;
type ChangeOf<Entity extends Stored> = Pick<Entity, "id"> & Partial<NewOf<Entity>>;

interface Pitch extends Stored {
  row: string;
  metres: number;
}

const change: ChangeOf<Pitch> = { metres: 11 };`,
      compilerError: `index.ts(12,7): error TS2322: Type '{ metres: number; }' is not assignable to type 'ChangeOf<Pitch>'.
  Property 'id' is missing in type '{ metres: number; }' but required in type 'Pick<Pitch, "id">'.`,
      code: `interface Stored {
  id: string;
}
type NewOf<Entity extends Stored> = Omit<Entity, "id">;
type ChangeOf<Entity extends Stored> = Pick<Entity, "id"> & Partial<NewOf<Entity>>;

interface Pitch extends Stored {
  row: string;
  metres: number;
}

function applyChange<Entity extends Stored>(entities: readonly Entity[], change: ChangeOf<Entity>): Entity[] {
  return entities.map((entity) => (entity.id === change.id ? { ...entity, ...change } : entity));
}

const draft: NewOf<Pitch> = { row: "B", metres: 9 };
const pitches: Pitch[] = [{ id: "p1", ...draft }, { id: "p2", row: "C", metres: 6 }];

console.log(applyChange(pitches, { id: "p2", metres: 11 }));`,
      compilerResult: `No errors.`,
      output: `[
  { id: 'p1', row: 'B', metres: 9 },
  { id: 'p2', row: 'C', metres: 11 }
]`,
      note: `ChangeOf requires the id and leaves the rest optional. If you forget the id, you are told at the call and not by an update that hits no row.`
    },
    {
      heading: `5.2 A frame around every member`,
      level: `advanced`,
      paragraphs: [
        `So far the frame surrounded the content as a whole. A mapped type can put one around each member instead. The state of a form is the best example: for each field of the model there is a value, a flag whether it was touched, and maybe an error.`,
        `The type FormState<Model> follows the model. If the model gets a new field, all places that build a state are reported.`
      ],
      analogy: `In a hotel, not the guest list is put behind glass, but every guest gets a room of their own, with a door, a number and a "do not disturb" sign.`,
      wrongCode: `interface FieldState<Value> {
  value: Value;
  touched: boolean;
}
type FormState<Model> = { [Field in keyof Model]: FieldState<Model[Field]> };

const checkIn: FormState<{ guest: string; dogs: number }> = {
  guest: { value: "Osei", touched: true },
  dogs: { value: "one", touched: false },
};`,
      compilerError: `index.ts(9,11): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `interface FieldState<Value> {
  value: Value;
  touched: boolean;
}
type FormState<Model> = { [Field in keyof Model]: FieldState<Model[Field]> };

function touchedFields<Model>(state: FormState<Model>): (keyof Model)[] {
  const touched: (keyof Model)[] = [];
  for (const field in state) {
    if (state[field].touched) touched.push(field);
  }
  return touched;
}

const checkIn: FormState<{ guest: string; dogs: number; plate: string }> = {
  guest: { value: "Osei", touched: true },
  dogs: { value: 1, touched: false },
  plate: { value: "XK-201", touched: true },
};

console.log(touchedFields(checkIn));
console.log(checkIn.dogs.value + 1);`,
      compilerResult: `No errors.`,
      output: `[ 'guest', 'plate' ]
2`,
      note: `dogs remains a number inside its frame, and guest a string. A form state with a common value: string would have lost that.`
    }
  ]
};

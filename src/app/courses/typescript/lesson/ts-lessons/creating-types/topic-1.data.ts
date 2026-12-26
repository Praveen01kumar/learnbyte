import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. One entity, a family of types`,
  level: `beginner`,
  paragraphs: [
    `Start with the complete entity, the shape as it is stored. All other types answer the question of who is holding the data at that moment. Somebody creating a record cannot know the id. Somebody editing may send any subset, but not the id. A visitor sees a few chosen fields.`,
    `Each answer is a short combination of built-ins. What matters is that you give each its own name. ScooterPatch in a signature tells the reader what happens. Partial<Omit<Scooter, "id" | "registeredAt">> tells them how it was made, which is rarely what they want to know.`,
    `The compiler expands these aliases when it needs to compare them, so a name costs nothing. On the contrary: named types show up under their name in many error messages.`
  ],
  analogy: `A theatre has one script. The actors get their lines, the light technician gets the cues, the audience gets a programme. If a scene is cut, it is cut in the script, and all the others are printed again from it.`,
  diagram: `                 +--> NewScooter     (what a creator sends)
Scooter (row) ---+--> ScooterPatch   (what an editor may change)
                 +--> ScooterCard    (what a customer sees)`,
  wrongCode: `interface Scooter {
  id: string;
  registeredAt: string;
  model: string;
  batteryPercent: number;
}

type NewScooter = Omit<Scooter, "id" | "registeredAt">;
type ScooterPatch = Partial<NewScooter>;

const patch: ScooterPatch = { id: "S-9", batteryPercent: 80 };`,
  compilerError: `index.ts(11,31): error TS2322: Type '{ id: string; batteryPercent: number; }' is not assignable to type 'Partial<NewScooter>'.
  Object literal may only specify known properties, and 'id' does not exist in type 'Partial<NewScooter>'.`,
  code: `interface Scooter {
  id: string;
  registeredAt: string;
  model: string;
  batteryPercent: number;
}

type NewScooter = Omit<Scooter, "id" | "registeredAt">;
type ScooterPatch = Partial<NewScooter>;
type ScooterCard = Pick<Scooter, "model" | "batteryPercent">;

const register = (input: NewScooter): Scooter => ({ ...input, id: "S-1", registeredAt: "2024-04-01" });
const edit = (scooter: Scooter, patch: ScooterPatch): Scooter => ({ ...scooter, ...patch });
const toCard = ({ model, batteryPercent }: Scooter): ScooterCard => ({ model, batteryPercent });

const scooter = edit(register({ model: "Zip", batteryPercent: 100 }), { batteryPercent: 64 });
console.log(scooter);
console.log(toCard(scooter));`,
  compilerResult: `No errors. ScooterPatch builds on NewScooter, so a field that creators may not set cannot be edited either.`,
  output: `{
  model: 'Zip',
  batteryPercent: 64,
  id: 'S-1',
  registeredAt: '2024-04-01'
}
{ model: 'Zip', batteryPercent: 64 }`,
  note: `Derive from the nearest relative. A patch is "any part of what you may create", so it comes from NewScooter and not from Scooter.`,
  mistakes: [
    `Taking the smallest type as the source and growing the others by intersection in five places. One complete source is easier to follow.`,
    `Exporting the expression instead of a name, so that every file repeats it.`
  ],
  edgeCases: [
    `Two aliases with the same members are interchangeable. Names document, they do not separate. For real separation you need a brand.`
  ],
  subsections: [
    {
      heading: `1.1 A generic recipe for the family`,
      level: `intermediate`,
      paragraphs: [
        `With the third entity you notice that you are writing the same expressions again. That is the time for generic aliases. If all stored rows share the generated fields, describe those once and constrain the parameter to them.`,
        `The constraint is what keeps this honest. A type without an id cannot be used with CreateInput, and you find that out immediately.`
      ],
      analogy: `A baker with a cutter does not measure each biscuit. The dough has to be larger than the cutter, though.`,
      wrongCode: `interface Stored {
  id: number;
  createdAt: string;
}

type CreateInput<T extends Stored> = Omit<T, keyof Stored>;

type TagInput = CreateInput<{ label: string }>;`,
      compilerError: `index.ts(8,29): error TS2344: Type '{ label: string; }' does not satisfy the constraint 'Stored'.
  Type '{ label: string; }' is missing the following properties from type 'Stored': id, createdAt`,
      code: `interface Stored {
  id: number;
  createdAt: string;
}

type CreateInput<T extends Stored> = Omit<T, keyof Stored>;
type UpdateInput<T extends Stored> = Pick<T, "id"> & Partial<CreateInput<T>>;

interface Course extends Stored {
  title: string;
  seats: number;
}

interface Teacher extends Stored {
  fullName: string;
}

const course: CreateInput<Course> = { title: "Bookbinding", seats: 8 };
const teacher: CreateInput<Teacher> = { fullName: "Oona Berg" };
const change: UpdateInput<Course> = { id: 3, seats: 10 };
console.log(course, teacher, change);`,
      compilerResult: `No errors.`,
      output: `{ title: 'Bookbinding', seats: 8 } { fullName: 'Oona Berg' } { id: 3, seats: 10 }`,
      note: `keyof Stored in the Omit means that a new generated field, such as updatedAt, disappears from all inputs as soon as it is added to Stored.`
    },
    {
      heading: `1.2 Different types for reading and writing`,
      level: `intermediate`,
      paragraphs: [
        `Now and then the write type and the read type differ in more than missing fields. You write a categoryId and read a whole category. You write a plain password and never read it. Remove what differs, then add what is specific to that side.`,
        `Do not force this into a single generic. The entity-specific part is where the interesting decisions are, and it should be visible.`
      ],
      analogy: `On a postcard you write an address. The postman's system shows a district, a route and a street number. Same card, different sides.`,
      wrongCode: `interface Recipe {
  id: number;
  title: string;
  category: { id: number; name: string };
}

type RecipeWrite = Omit<Recipe, "id" | "category"> & { categoryId: number };

const draft: RecipeWrite = { title: "Borscht", category: { id: 2, name: "Soups" } };`,
      compilerError: `index.ts(9,48): error TS2322: Type '{ title: string; category: { id: number; name: string; }; }' is not assignable to type 'RecipeWrite'.
  Object literal may only specify known properties, but 'category' does not exist in type 'RecipeWrite'. Did you mean to write 'categoryId'?`,
      code: `interface Recipe {
  id: number;
  title: string;
  category: { id: number; name: string };
}

type RecipeWrite = Omit<Recipe, "id" | "category"> & { categoryId: Recipe["category"]["id"] };

const categories = new Map([[2, "Soups"], [3, "Bread"]]);

function save({ categoryId, ...fields }: RecipeWrite, id: number): Recipe {
  const name = categories.get(categoryId) ?? "Uncategorised";
  return { ...fields, id, category: { id: categoryId, name } };
}

console.log(save({ title: "Borscht", categoryId: 2 }, 11));`,
      compilerResult: `No errors.`,
      output: `{ title: 'Borscht', id: 11, category: { id: 2, name: 'Soups' } }`,
      note: `Recipe["category"]["id"] keeps the id type connected. When ids become strings, categoryId follows.`
    }
  ]
};

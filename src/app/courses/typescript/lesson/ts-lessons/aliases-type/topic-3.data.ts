import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Generic aliases as functions on types`,
  level: `intermediate`,
  paragraphs: [
    `Put parameters in angle brackets after the name and the alias becomes a template. You write type Page<Item> = { items: Item[]; next?: number } once, and Page<Invoice>, Page<Customer> and Page<string> are all available.`,
    `It helps to read such an alias as a function whose arguments and result are types. Page takes an item type and returns an object type. The call uses angle brackets, happens in the checker, and leaves nothing in the output.`,
    `There are limits to the comparison. An alias must be given its arguments when it is used, and nothing is inferred for it from a value. When you write const page: Page = ..., you get TS2314. Inference belongs to function calls, so a small helper function is often a good partner for a generic alias.`
  ],
  analogy: `A form with the blank "I, ______, borrow ______" is printed once. Filled in, it is a contract between particular people about a particular ladder. Unfilled, nobody can sign it.`,
  wrongCode: `type Page<Item> = { items: Item[]; next?: number };

const firstPage: Page = { items: ["a", "b"], next: 2 };`,
  compilerError: `index.ts(3,18): error TS2314: Generic type 'Page' requires 1 type argument(s).`,
  code: `type Page<Item> = { items: Item[]; next?: number };
type Loader<Item> = (page: number) => Page<Item>;

function paginate<Item>(all: Item[], size: number): Loader<Item> {
  return (page) => {
    const start = (page - 1) * size;
    const items = all.slice(start, start + size);
    return start + size < all.length ? { items, next: page + 1 } : { items };
  };
}

function collect<Item>(load: Loader<Item>): Item[] {
  const result: Item[] = [];
  let page: number | undefined = 1;
  while (page !== undefined) {
    const current: Page<Item> = load(page);
    result.push(...current.items);
    page = current.next;
  }
  return result;
}

const loadFerries = paginate(["Aurora", "Baltica", "Cirrus", "Dana", "Erna"], 2);
console.log(loadFerries(1));
console.log(collect(loadFerries).length);`,
  compilerResult: `No errors.`,
  output: `{ items: [ 'Aurora', 'Baltica' ], next: 2 }
5`,
  note: `Loader uses Page inside, and Item is handed through. Small aliases that build on each other are easier to read than a single large one.`,
  mistakes: [
    `Adding a type parameter that is used nowhere in the body. All variants are then the same type and the parameter protects nothing.`,
    `Expecting inference for a generic alias in an annotation. Either write the argument or use a function that infers it.`
  ],
  edgeCases: [
    `Alias parameters cannot themselves be generic. You cannot pass Page without its argument to another alias and have it applied there.`
  ],
  subsections: [
    {
      heading: `3.1 Constraints and defaults on alias parameters`,
      level: `intermediate`,
      paragraphs: [
        `A parameter can be limited with extends and given a default with an equals sign, as in a generic function. The constraint is checked at the place where someone uses the alias, so a nonsensical combination is rejected where it is written.`,
        `Defaults make an alias pleasant for the common case. Parameters with a default must come after those without.`
      ],
      analogy: `The machine for engraved signs takes texts of up to thirty letters and engraves in black unless you ask for something else.`,
      wrongCode: `type WithId = { id: string };
type Change<Entity extends WithId, Actor = string> = {
  entity: Entity["id"];
  by: Actor;
};

type RoomChange = Change<{ floor: number }>;`,
      compilerError: `index.ts(7,26): error TS2344: Type '{ floor: number; }' does not satisfy the constraint 'WithId'.
  Property 'id' is missing in type '{ floor: number; }' but required in type 'WithId'.`,
      code: `type WithId = { id: string };
type Change<Entity extends WithId, Actor = string> = {
  entity: Entity["id"];
  fields: Partial<Omit<Entity, "id">>;
  by: Actor;
};

type Room = { id: string; floor: number; beds: number };
type Robot = { robot: number };

const manual: Change<Room> = { entity: "r-12", fields: { beds: 3 }, by: "Greta" };
const nightly: Change<Room, Robot> = { entity: "r-14", fields: { floor: 2 }, by: { robot: 9 } };

console.log(\`\${manual.by} set \${Object.keys(manual.fields)} on \${manual.entity}\`);
console.log(\`robot \${nightly.by.robot} set \${Object.keys(nightly.fields)} on \${nightly.entity}\`);`,
      compilerResult: `No errors.`,
      output: `Greta set beds on r-12
robot 9 set floor on r-14`,
      note: `Partial and Omit are generic aliases, too. They come with TypeScript and are written in the same language you are using here.`
    },
    {
      heading: `3.2 Fixing some arguments with a second alias`,
      level: `intermediate`,
      paragraphs: [
        `If your project uses the same argument repeatedly, define an alias that fills it in. The new one takes only what remains open. It is the type-level version of a function that calls another with one argument preset.`,
        `Such specialised names carry the conventions of a project: this is what an API result looks like here, that is how we write an event handler.`
      ],
      analogy: `The bakery's order form has twenty fields. For the café next door, a copy with nineteen of them filled in lies next to the phone.`,
      code: `type Outcome<Value, Problem> = { ok: true; value: Value } | { ok: false; problem: Problem };

type FormProblem = { field: string; message: string };
type FormOutcome<Value> = Outcome<Value, FormProblem>;

function readAge(text: string): FormOutcome<number> {
  const age = Number(text);
  return Number.isInteger(age) && age > 0
    ? { ok: true, value: age }
    : { ok: false, problem: { field: "age", message: \`"\${text}" is not an age\` } };
}

for (const text of ["34", "abc"]) {
  const outcome = readAge(text);
  console.log(outcome.ok ? outcome.value : \`\${outcome.problem.field}: \${outcome.problem.message}\`);
}`,
      compilerResult: `No errors.`,
      output: `34
age: "abc" is not an age`,
      note: `Union aliases work well as return types because the caller narrows them with a single check on ok.`
    }
  ]
};

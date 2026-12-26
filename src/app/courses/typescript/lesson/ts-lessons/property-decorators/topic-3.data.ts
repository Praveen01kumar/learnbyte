import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Marking fields for other code to read`,
  level: `intermediate`,
  paragraphs: [
    `A large group of field decorators does not touch the value at all. They mark: this field goes into the export, that one is secret, this one needs a label. Another function reads the marks later. The decorated class stays a plain data class.`,
    `The context gives you what you need for that. context.name is the key, and context.access.get(object) reads the current value of the field from an instance. If you store the access functions instead of the names, the reader does not need any indexing by string and works with proper types.`,
    `The remaining question is where to store the marks. A list in the module works for one class. As soon as several classes use the same decorator you want one list per class.`
  ],
  analogy: `Sticky dots on the furniture tell the movers what goes to the new flat. The dot does nothing to the wardrobe. It works because somebody comes along who knows what a blue dot means.`,
  code: `interface Column {
  title: string;
  read(row: Invoice): string;
}
const columns: Column[] = [];

function column(title: string) {
  return <Value extends string | number>(
    _value: undefined,
    context: ClassFieldDecoratorContext<Invoice, Value>,
  ): void => {
    columns.push({ title, read: (row) => String(context.access.get(row)) });
  };
}

class Invoice {
  @column("Customer") customer: string;
  @column("Total") total: number;
  internalNote = "pays late";

  constructor(customer: string, total: number) {
    this.customer = customer;
    this.total = total;
  }
}

const invoices = [new Invoice("Bakkerij Smit", 120), new Invoice("Studio Nine", 75)];
console.log(columns.map((item) => item.title).join(" | "));
for (const invoice of invoices) {
  console.log(columns.map((item) => item.read(invoice)).join(" | "));
}`,
  compilerResult: `No errors.`,
  output: `Customer | Total
Bakkerij Smit | 120
Studio Nine | 75`,
  note: `internalNote has no mark and therefore does not appear in the export. Marking what may leave is safer than marking what must not.`,
  mistakes: [
    `Storing the initial value as if it were the current one. Read through access.get at the moment you need it.`,
    `Using one global list for all classes, so that fields of an invoice show up in the export of customers.`
  ],
  edgeCases: [
    `context.metadata, an official object for such marks that is shared per class, came with TypeScript 5.2. It is course only and not usable in this site's code.`
  ],
  subsections: [
    {
      heading: `3.1 One list per class`,
      level: `intermediate`,
      paragraphs: [
        `A field decorator does not learn which class it belongs to, because the class is not finished yet. The first moment you can ask is when an object is created: in an addInitializer callback this.constructor is the class.`,
        `The callback runs for each object, so use a Set, where adding twice does no harm. This way nothing needs a class decorator as a partner.`
      ],
      analogy: `New employees do not know on their first morning which team they will sit with. Ask them at the first lunch, and the answer is right there at the table.`,
      code: `const secrets = new Map<Function, Set<string>>();

function secret<This extends object>(_value: undefined, context: ClassFieldDecoratorContext<This>): void {
  context.addInitializer(function () {
    const names = secrets.get(this.constructor) ?? new Set<string>();
    names.add(String(context.name));
    secrets.set(this.constructor, names);
  });
}

function safeText(target: object): string {
  const hidden = secrets.get(target.constructor) ?? new Set<string>();
  return Object.entries(target)
    .map(([key, value]) => \`\${key}=\${hidden.has(key) ? "***" : String(value)}\`)
    .join(" ");
}

class WifiAccess {
  network = "guest";
  @secret phrase = "blue-otter";
}

class DoorAccess {
  door = 3;
  @secret pin = 9041;
}

console.log(safeText(new WifiAccess()));
console.log(safeText(new DoorAccess()));`,
      compilerResult: `No errors.`,
      output: `network=guest phrase=***
door=3 pin=***`,
      note: `Because this.constructor is the class of the actual object, instances of a subclass get their own complete list, including the inherited marks.`
    },
    {
      heading: `3.2 Decorating a #private field`,
      level: `advanced`,
      paragraphs: [
        `Standard field decorators can be placed on #private fields. The name in the context is a string with the # in it, and access.get reads the value although no code outside the class could. That is power handed out by the class author, who wrote the @ line.`,
        `It is useful for debugging or for storing state. Be careful with it: whoever has the access function can read the field, so do not leave it in an exported array.`
      ],
      analogy: `You give the plumber the key to the cellar for one day. If he hangs it on a hook at the bus stop, your lock is still intact and no longer of any use.`,
      code: `type Peek = (target: Thermos) => number;
const peeks = new Map<string, Peek>();

function debugField(_value: undefined, context: ClassFieldDecoratorContext<Thermos, number>): void {
  peeks.set(String(context.name), (target) => context.access.get(target));
}

class Thermos {
  @debugField #temperature = 88;
  @debugField cups = 4;

  pour(): void {
    this.cups -= 1;
    this.#temperature -= 6;
  }
}

const flask = new Thermos();
flask.pour();
for (const [name, read] of peeks) {
  console.log(name, read(flask));
}`,
      compilerResult: `No errors.`,
      output: `#temperature 82
cups 3`,
      note: `A private member declared with the TypeScript keyword private counts as public here: context.private is false, because at runtime it is an ordinary property.`
    }
  ]
};

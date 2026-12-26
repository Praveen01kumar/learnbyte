import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Implementing and extending generic types`,
  level: `intermediate`,
  paragraphs: [
    `A generic class can implement a generic interface and pass its own parameter along: class MemoryStore<Value> implements Store<Value>. It can also settle the question and implement Store<string>. Both are common. The first keeps the choice open for whoever creates the object, the second makes it for them.`,
    `With extends you have the same options. class AuditLog<Entry> extends List<Entry> stays generic, class Guestbook extends List<Signature> does not. The base class is written once, and every inherited method has the types that fit the argument.`,
    `You cannot extend a bare type parameter, as in class Extra<Base> extends Base. The compiler needs to know the members when it checks the class. Mixins get around this with constructor functions, a technique with its own lesson.`
  ],
  analogy: `A franchise manual says "each branch sells one product range". The branch at the station decided on sandwiches and has it painted on the window. The new branch leaves that line open until it finds a tenant.`,
  wrongCode: `interface Store<Value> {
  read(key: string): Value | undefined;
  write(key: string, value: Value): void;
}

class SessionStore<Value> implements Store<Value> {
  private readonly data = new Map<string, Value>();
  read(key: string): Value | undefined {
    return this.data.get(key);
  }
  write(key: string, value: string): void {
    this.data.set(key, value);
  }
}`,
  compilerError: `index.ts(11,3): error TS2416: Property 'write' in type 'SessionStore<Value>' is not assignable to the same property in base type 'Store<Value>'.
  Type '(key: string, value: string) => void' is not assignable to type '(key: string, value: Value) => void'.
    Types of parameters 'value' and 'value' are incompatible.
      Type 'Value' is not assignable to type 'string'.
index.ts(12,24): error TS2345: Argument of type 'string' is not assignable to parameter of type 'Value'.
  'Value' could be instantiated with an arbitrary type which could be unrelated to 'string'.`,
  code: `interface Store<Value> {
  read(key: string): Value | undefined;
  write(key: string, value: Value): void;
}

class SessionStore<Value> implements Store<Value> {
  private readonly data = new Map<string, Value>();
  read(key: string): Value | undefined {
    return this.data.get(key);
  }
  write(key: string, value: Value): void {
    this.data.set(key, value);
  }
}

function touch(store: Store<number>, key: string): number {
  const visits = (store.read(key) ?? 0) + 1;
  store.write(key, visits);
  return visits;
}

const visits = new SessionStore<number>();
touch(visits, "lea");
console.log(touch(visits, "lea"), visits.read("jonas"));`,
  compilerResult: `No errors.`,
  output: `2 undefined`,
  note: `touch depends on the interface and not on the class. In a test you can pass any object with a matching read and write.`,
  mistakes: [
    `Forgetting the argument after extends or implements. The base type has parameters too, and they must be filled in.`,
    `Declaring more parameters on the subclass than anybody uses, "for symmetry" with the base class.`
  ],
  edgeCases: [
    `A default type parameter on the base class makes the argument optional in the extends clause as well.`
  ],
  subsections: [
    {
      heading: `4.1 A base class that asks for the missing step`,
      level: `intermediate`,
      paragraphs: [
        `Abstract generic classes suit families of processors. The base class has the common course of events, for example read, parse, collect errors. Subclasses fill in one step and at the same time decide on the type.`,
        `Users of a subclass never see type arguments. They deal with a class whose methods return the right thing.`
      ],
      analogy: `A baking course gives every group the same schedule: mix, rest, bake, taste. What goes into the bowl is up to the group, and it determines what everyone tastes at the end.`,
      wrongCode: `abstract class LineImporter<Row> {
  protected abstract parse(cells: string[]): Row | undefined;
  import(text: string): Row[] {
    return text.split("\\n").flatMap((line) => this.parse(line.split(";")) ?? []);
  }
}

class PlantImporter extends LineImporter<{ species: string; litres: number }> {
  protected parse([species, litres]: string[]) {
    return { species, litres };
  }
}`,
      compilerError: `index.ts(9,13): error TS2416: Property 'parse' in type 'PlantImporter' is not assignable to the same property in base type 'LineImporter<{ species: string; litres: number; }>'.
  Type '([species, litres]: string[]) => { species: string; litres: string; }' is not assignable to type '(cells: string[]) => { species: string; litres: number; } | undefined'.
    Call signature return types '{ species: string; litres: string; }' and '{ species: string; litres: number; } | undefined' are incompatible.
      The types of 'litres' are incompatible between these types.
        Type 'string' is not assignable to type 'number'.`,
      code: `abstract class LineImporter<Row> {
  protected abstract parse(cells: string[]): Row | undefined;

  import(text: string): Row[] {
    return text.split("\\n").flatMap((line) => this.parse(line.split(";")) ?? []);
  }
}

interface Watering {
  species: string;
  litres: number;
}

class PlantImporter extends LineImporter<Watering> {
  protected parse([species, litres]: string[]): Watering | undefined {
    const amount = Number(litres);
    return species && amount > 0 ? { species, litres: amount } : undefined;
  }
}

const rows = new PlantImporter().import("fern;0.5\\nmonstera;1.2\\nbroken line");
console.log(rows.length, rows.reduce((sum, row) => sum + row.litres, 0).toFixed(1));`,
      compilerResult: `No errors.`,
      output: `2 1.7`,
      note: `The mistake in the first version is a classic: text from a file stays text. The base class with Row spelled out catches it at the subclass.`
    },
    {
      heading: `4.2 Fluent builders that collect types`,
      level: `advanced`,
      paragraphs: [
        `Every call to a method can return an object with a different type argument. Builders use that to keep a record of what has been configured so far. After with("port", 8080), the type of the builder contains a port of type number, and build returns an object with exactly the fields that were set.`,
        `Internally the values sit in a plain object, and a cast is needed at one spot where the new type is put together. This is a fair price if it stays inside the class.`
      ],
      analogy: `With every course the waiter adds a line to your bill. At the end you do not get "some food items", you get the list of what this table really had.`,
      wrongCode: `class SettingsBuilder<Collected extends object = {}> {
  private constructor(private readonly values: Collected) {}
  static start(): SettingsBuilder {
    return new SettingsBuilder({});
  }
  with<Key extends string, Value>(key: Key, value: Value) {
    const added = { [key]: value } as Record<Key, Value>;
    return new SettingsBuilder<Collected & Record<Key, Value>>({ ...this.values, ...added });
  }
  build(): Collected {
    return this.values;
  }
}

const settings = SettingsBuilder.start().with("port", 8080).build();
console.log(settings.host);`,
      compilerError: `index.ts(16,22): error TS2339: Property 'host' does not exist on type 'Record<"port", number>'.`,
      code: `class SettingsBuilder<Collected extends object = {}> {
  private constructor(private readonly values: Collected) {}

  static start(): SettingsBuilder {
    return new SettingsBuilder({});
  }

  with<Key extends string, Value>(key: Key, value: Value) {
    const added = { [key]: value } as Record<Key, Value>;
    return new SettingsBuilder<Collected & Record<Key, Value>>({ ...this.values, ...added });
  }

  build(): Collected {
    return this.values;
  }
}

const settings = SettingsBuilder.start().with("port", 8080).with("host", "pi.local").build();
console.log(settings.host.toUpperCase(), settings.port + 1);`,
      compilerResult: `No errors.`,
      output: `PI.LOCAL 8081`,
      note: `Each step must be used through its return value. Calling builder.with(...) and then continuing with the old variable loses the addition, both in the type and in the values.`
    }
  ]
};

import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Start with a sorted list`,
    task: `Write a standard field decorator sortedAtStart for fields of type string[]. The initial array should be stored sorted, and the array in the source must not be modified. Print the field.`,
    hint: `Return an initializer that spreads the array into a new one before sorting.`,
    solution: `function sortedAtStart(_value: undefined, _context: ClassFieldDecoratorContext) {
  return (initial: string[]): string[] => [...initial].sort();
}

const imported = ["thyme", "basil", "sage"];

class HerbShelf {
  @sortedAtStart jars = imported;
}

console.log(new HerbShelf().jars.join(", "));
console.log(imported.join(", "));`,
    expectedOutput: `basil, sage, thyme
thyme, basil, sage`
  },
  {
    title: `Count the writes`,
    task: `Create an accessor decorator countedWrites that counts how often a value was assigned, for all instances together, in an exported or global Map with the field name as key. The initial value should not count.`,
    hint: `Only implement set. The initial value does not pass through it.`,
    solution: `const writes = new Map<string, number>();

function countedWrites<This, Value>(
  target: ClassAccessorDecoratorTarget<This, Value>,
  context: ClassAccessorDecoratorContext<This, Value>,
): ClassAccessorDecoratorResult<This, Value> {
  const name = String(context.name);
  return {
    set(value) {
      writes.set(name, (writes.get(name) ?? 0) + 1);
      target.set.call(this, value);
    },
  };
}

class Whiteboard {
  @countedWrites accessor text = "welcome";
}

const roomA = new Whiteboard();
const roomB = new Whiteboard();
roomA.text = "agenda";
roomA.text = "decisions";
roomB.text = "lunch";
console.log(writes.get("text"), roomA.text, roomB.text);`,
    expectedOutput: `3 decisions lunch`
  },
  {
    title: `Rename fields for an API`,
    task: `In the legacy system write ApiName(name), which stores another name for a property, and toPayload(object), which returns a JSON string with the changed names. Properties without the decorator keep theirs.`,
    hint: `Map the entries of the object and build a new one with Object.fromEntries.`,
    solution: `const apiNames = new Map<Function, Map<string, string>>();

function ApiName(name: string) {
  return (target: object, property: string): void => {
    const own = apiNames.get(target.constructor) ?? new Map<string, string>();
    apiNames.set(target.constructor, own.set(property, name));
  };
}

function toPayload(source: object): string {
  const own = apiNames.get(source.constructor);
  return JSON.stringify(
    Object.fromEntries(Object.entries(source).map(([key, value]) => [own?.get(key) ?? key, value])),
  );
}

class Shipment {
  @ApiName("ship_to") destination = "Turku";
  @ApiName("weight_kg") weight = 12;
  fragile = true;
}

console.log(toPayload(new Shipment()));`,
    expectedOutput: `{"ship_to":"Turku","weight_kg":12,"fragile":true}`
  }
];

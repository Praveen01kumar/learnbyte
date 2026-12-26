import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A traffic light as a constant`,
    task: `Define a constant object with the colours red, amber and green and their duration in seconds. Derive the type of the colours from it and write a function that returns the total duration of a list of colours.`,
    hint: `as const together with keyof typeof.`,
    solution: `const lightSeconds = { red: 30, amber: 4, green: 25 } as const;

type LightColour = keyof typeof lightSeconds;

function totalSeconds(colours: readonly LightColour[]): number {
  return colours.reduce((sum, colour) => sum + lightSeconds[colour], 0);
}

console.log(totalSeconds(["red", "amber", "green", "amber"]));`,
    expectedOutput: `63`
  },
  {
    title: `A counter with an upper limit`,
    task: `Write a factory createTurnCounter(limit) whose object has the methods next and reset and the property left. The current count must not be accessible from outside. Show that two counters are independent.`,
    hint: `Keep the count in a local variable, and write left as a getter.`,
    solution: `interface TurnCounter {
  next(): boolean;
  reset(): void;
  readonly left: number;
}

function createTurnCounter(limit: number): TurnCounter {
  let used = 0;
  return {
    next() {
      if (used >= limit) {
        return false;
      }
      used += 1;
      return true;
    },
    reset() {
      used = 0;
    },
    get left() {
      return limit - used;
    },
  };
}

const wizard = createTurnCounter(2);
const knight = createTurnCounter(5);
console.log(wizard.next(), wizard.next(), wizard.next());
wizard.reset();
console.log(wizard.left, knight.left);`,
    expectedOutput: `true true false
2 5`
  },
  {
    title: `Update a nested object without changing it`,
    task: `Given an address book entry with a name and an address consisting of street and city, write moveTo(entry, city) that returns a new entry with a different city. All fields are readonly. Show that the original has not changed and that the street was taken over.`,
    hint: `You need one spread per level.`,
    solution: `interface AddressEntry {
  readonly name: string;
  readonly address: { readonly street: string; readonly city: string };
}

function moveTo(entry: AddressEntry, city: string): AddressEntry {
  return { ...entry, address: { ...entry.address, city } };
}

const before: AddressEntry = { name: "Selma", address: { street: "Quay 3", city: "Aarhus" } };
const after = moveTo(before, "Odense");
console.log(before.address.city, "->", after.address.city);
console.log(after.address.street, before.address === after.address);`,
    expectedOutput: `Aarhus -> Odense
Quay 3 false`
  },
  {
    title: `A typed wrapper for Object.create`,
    task: `Write a generic function inherit(base, own) that returns an object with base as its prototype and the own properties on it. The result type has to contain both parts. Prove that the base properties are inherited and not copied.`,
    hint: `The return type is Base & Own. Object.hasOwn shows where a property is located.`,
    solution: `function inherit<Base extends object, Own extends object>(base: Base, own: Own): Base & Own {
  return Object.assign(Object.create(base), own);
}

const instrument = { tuned: true, sound: () => "pling" };
const banjo = inherit(instrument, { strings: 5 });

console.log(banjo.sound(), banjo.strings, banjo.tuned);
console.log(Object.hasOwn(banjo, "strings"), Object.hasOwn(banjo, "tuned"));
instrument.tuned = false;
console.log(banjo.tuned);`,
    expectedOutput: `pling 5 true
true false
false`
  }
];

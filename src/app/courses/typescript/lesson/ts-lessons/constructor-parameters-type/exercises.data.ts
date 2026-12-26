import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Copy with the same arguments`,
    task: `Given a class Candle with scent and hours, define the type of its arguments and create three candles from an array of tuples. Print the scent of each and the total burning time.`,
    hint: `The array has the type ConstructorParameters<typeof Candle>[]. Spread each tuple into new.`,
    solution: `class Candle {
  constructor(readonly scent: string, readonly hours: number) {}
}

const orders: ConstructorParameters<typeof Candle>[] = [
  ["pine", 30],
  ["vanilla", 45],
  ["none", 20],
];

const candles = orders.map((order) => new Candle(...order));
console.log(candles.map((candle) => candle.scent).join(", "));
console.log(candles.reduce((sum, candle) => sum + candle.hours, 0), "hours");`,
    expectedOutput: `pine, vanilla, none
95 hours`
  },
  {
    title: `Options without an exported type`,
    task: `A class Uploader takes a name and an optional options object that has no exported interface. Extract the type of the options without undefined, write a constant of that type and use it for two uploaders.`,
    hint: `Take index 1 of the tuple and wrap it in NonNullable.`,
    solution: `class Uploader {
  constructor(readonly name: string, readonly options?: { retries: number; folder: string }) {}
}

type UploaderOptions = NonNullable<ConstructorParameters<typeof Uploader>[1]>;

const archive: UploaderOptions = { retries: 3, folder: "/archive" };
const uploaders = [new Uploader("photos", archive), new Uploader("scans", { ...archive, retries: 1 })];

for (const { name, options } of uploaders) {
  console.log(name, options?.folder, options?.retries);
}`,
    expectedOutput: `photos /archive 3
scans /archive 1`
  },
  {
    title: `A lazy instance`,
    task: `Write lazy(Ctor, ...args) that returns a function. The first call creates the instance, later calls return the same one. Prove that the constructor runs once.`,
    hint: `Infer the argument tuple A and the instance T from the class instead of using ConstructorParameters. Keep the instance in a closure.`,
    solution: `function lazy<A extends unknown[], T>(Ctor: new (...args: A) => T, ...args: A): () => T {
  let instance: T | undefined;
  return () => (instance ??= new Ctor(...args));
}

class Dictionary {
  constructor(readonly language: string) {
    console.log("loading", language);
  }
}

const dutch = lazy(Dictionary, "nl");
console.log("ready");
console.log(dutch().language, dutch() === dutch());`,
    expectedOutput: `ready
loading nl
nl true`
  },
  {
    title: `Named arguments for a positional class`,
    task: `Write a type that turns the two constructor parameters of a class into an object with the names you supply as a tuple, for example ["street", "number"]. Use it in a function that creates an Address from such an object.`,
    hint: `Map over the indexes of the names tuple: for the key "0" take the parameter at "0". An as clause gives the property its name.`,
    solution: `class Address {
  constructor(readonly street: string, readonly houseNumber: number) {}
}

type Named<Names extends readonly string[], Args extends readonly unknown[]> = {
  [I in Exclude<keyof Names, keyof readonly unknown[]> as Names[I] & string]:
    I extends keyof Args ? Args[I] : never;
};

type AddressInput = Named<["street", "number"], ConstructorParameters<typeof Address>>;

function toAddress(input: AddressInput): Address {
  return new Address(input.street, input.number);
}

const home = toAddress({ number: 18, street: "Quay Lane" });
console.log(\`\${home.street} \${home.houseNumber}\`);`,
    expectedOutput: `Quay Lane 18`
  }
];

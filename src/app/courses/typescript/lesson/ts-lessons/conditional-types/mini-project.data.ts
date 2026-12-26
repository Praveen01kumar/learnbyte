import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `What JSON gives you back`,
  description: [
    `Send an object through JSON.stringify and JSON.parse and you do not get the same type back. Dates arrive as strings, functions and undefined vanish, and nested data goes through the same treatment. Yet JSON.parse returns any, so the compiler will let you call getTime on a string.`,
    `This mini-project writes the rule down as a conditional type. The chain asks its questions in a fixed order: anything with a toJSON method becomes whatever that method returns, primitives pass, functions disappear, arrays and objects are processed recursively. The key filter in the object case removes properties whose value would be lost.`,
    `Run it, then try rental.pickup.getTime() on the copy. The error you get is the bug you did not ship.`
  ],
  code: `type Primitive = string | number | boolean | null;

type AfterJson<T> =
  T extends { toJSON(): infer Json } ? AfterJson<Json> :
  T extends Primitive ? T :
  T extends (...args: never[]) => unknown ? never :
  T extends readonly (infer Item)[] ? AfterJson<Item>[] :
  T extends object ? { [K in keyof T as [AfterJson<T[K]>] extends [never] ? never : K]: AfterJson<T[K]> } :
  never;

function throughJson<T>(value: T): AfterJson<T> {
  return JSON.parse(JSON.stringify(value));
}

interface Rental {
  bike: string;
  pickup: Date;
  extras: { name: string; addedOn: Date }[];
  deposit: number | null;
  print(): string;
}

const rental: Rental = {
  bike: "Cargo 3",
  pickup: new Date(Date.UTC(2024, 4, 17, 9)),
  extras: [{ name: "child seat", addedOn: new Date(Date.UTC(2024, 4, 16)) }],
  deposit: null,
  print() {
    return \`\${this.bike} for rent\`;
  },
};

const copy = throughJson(rental);

// strings now, so string methods are what the compiler offers
const day: string = copy.pickup.slice(0, 10);
const firstExtra = copy.extras[0];
console.log(copy.bike, day);
console.log(firstExtra.name, firstExtra.addedOn.endsWith("Z"));
console.log(copy.deposit === null ? "no deposit" : copy.deposit.toFixed(2));

const keys: (keyof typeof copy)[] = ["bike", "pickup", "extras", "deposit"];
console.log(keys.every((key) => key in copy), "print" in copy);

// turning the strings back into dates is now a visible step
const restored = { ...copy, pickup: new Date(copy.pickup) };
console.log(restored.pickup.getTime() === rental.pickup.getTime());`,
  compilerResult: `No errors.`,
  output: `Cargo 3 2024-05-17
child seat true
no deposit
true false
true`
};

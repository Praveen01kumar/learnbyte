import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. call, apply and bind`,
  level: `intermediate`,
  paragraphs: [
    `These three methods supply this by hand. call takes the object and then the arguments, apply takes the object and an array, bind returns a new function with the object fixed. For a long time they were untyped and returned any. With strictBindCallApply, part of strict since 3.2, they are checked against the function's signature.`,
    `What do they compare? For a function that declares this, the first argument must match that type. The remaining arguments must match the real parameters. For a function without a declaration, any object is accepted as this, since the compiler knows no requirement.`,
    `bind also removes the this parameter from the resulting type. That is why the bound function can be passed anywhere. If you give bind additional arguments, they disappear from the parameter list as well.`
  ],
  analogy: `A theatre can lend out a costume for the evening (call), or alter it so that it fits one actor for good (bind). In both cases somebody measures first.`,
  wrongCode: `function fuelCost(this: { litresPer100: number }, km: number, price: number): number {
  return (this.litresPer100 * km * price) / 100;
}

fuelCost.call({ litres: 6 }, 250, 1.8);
fuelCost.apply({ litresPer100: 6 }, ["250", 1.8]);`,
  compilerError: `index.ts(5,17): error TS2345: Argument of type '{ litres: number; }' is not assignable to parameter of type '{ litresPer100: number; }'.
  Object literal may only specify known properties, and 'litres' does not exist in type '{ litresPer100: number; }'.
index.ts(6,38): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `function fuelCost(this: { litresPer100: number }, km: number, price: number): number {
  return (this.litresPer100 * km * price) / 100;
}

const van = { litresPer100: 9, seats: 8 };
const scooter = { litresPer100: 3 };

console.log(fuelCost.call(van, 200, 2));
console.log(fuelCost.apply(scooter, [200, 2]));

const vanTrip = fuelCost.bind(van, 100);
console.log(vanTrip(1.5), vanTrip(2));`,
  compilerResult: `No errors. vanTrip has the type (price: number) => number.`,
  output: `36
12
13.5 18`,
  note: `Rebinding does nothing. vanTrip.call(scooter, 2) still computes for the van, and the types do not warn you.`,
  mistakes: [
    `Calling bind each time you add or remove an event listener. Every call returns a new function, so the removal does not find the first one.`,
    `Passing null as this out of habit to a function that declares one. The compiler refuses, and it is right.`
  ],
  edgeCases: [
    `For overloaded functions bind, call and apply see only the last signature, just like other inference from overloads.`
  ],
  subsections: [
    {
      heading: `3.1 Borrowing a method`,
      level: `intermediate`,
      paragraphs: [
        `Methods can be used on objects that never had them. The well-known case is an array method on something that only looks like an array. In the library, such methods do not declare this strictly, so the call compiles and returns loosely typed results. In your own code you can do better with a structural this.`,
        `Before borrowing, ask whether an ordinary function with a parameter would not be simpler. Usually it is.`
      ],
      analogy: `You can open a paint tin with a screwdriver. Nobody objects, provided the edge fits. If you open tins all day, buy a tin opener.`,
      wrongCode: `const ledger = {
  entries: [120, -45],
  balance(this: { entries: number[] }): number {
    return this.entries.reduce((sum, entry) => sum + entry, 0);
  },
};

const diary = { entries: ["rain", "sun"] };
ledger.balance.call(diary);`,
      compilerError: `index.ts(9,21): error TS2345: Argument of type '{ entries: string[]; }' is not assignable to parameter of type '{ entries: number[]; }'.
  Types of property 'entries' are incompatible.
    Type 'string[]' is not assignable to type 'number[]'.
      Type 'string' is not assignable to type 'number'.`,
      code: `const ledger = {
  entries: [120, -45],
  balance(this: { entries: number[] }): number {
    return this.entries.reduce((sum, entry) => sum + entry, 0);
  },
};

const pettyCash = { box: "blue tin", entries: [20, 5, -12] };
console.log(ledger.balance());
console.log(ledger.balance.call(pettyCash));

const balanceOf = ({ entries }: { entries: number[] }): number =>
  entries.reduce((sum, entry) => sum + entry, 0);
console.log(balanceOf(pettyCash));`,
      compilerResult: `No errors.`,
      output: `75
13
13`,
      note: `balanceOf does the same without call and without this. Keep the this version for functions that are truly meant to be methods.`
    },
    {
      heading: `3.2 ThisParameterType and OmitThisParameter`,
      level: `advanced`,
      paragraphs: [
        `Two helper types read the declaration. ThisParameterType gives the type of this, or unknown if the function declares none. OmitThisParameter gives the function type without it, which is what bind returns. You need them when you write helpers that bind functions for others.`,
        `Parameters ignores the this parameter. The tuple contains only what callers pass in parentheses.`
      ],
      analogy: `On a power tool there is a label with the required voltage and a leaflet on how to use it. An adapter manufacturer reads the first, a customer the second.`,
      wrongCode: `function rename(this: { name: string }, next: string): void {
  this.name = next;
}

const target: ThisParameterType<typeof rename> = { title: "Harbour" };`,
      compilerError: `index.ts(5,52): error TS2322: Type '{ title: string; }' is not assignable to type '{ name: string; }'.
  Object literal may only specify known properties, and 'title' does not exist in type '{ name: string; }'.`,
      code: `function rename(this: { name: string }, next: string): string {
  const before = this.name;
  this.name = next;
  return \`\${before} -> \${next}\`;
}

type Target = ThisParameterType<typeof rename>;
type Unbound = OmitThisParameter<typeof rename>;

function attach(target: Target): Unbound {
  return rename.bind(target);
}

const boat = { name: "Harbour Seal", metres: 11 };
const renameBoat = attach(boat);
console.log(renameBoat("Grey Seal"));
console.log(boat.name);`,
      compilerResult: `No errors.`,
      output: `Harbour Seal -> Grey Seal
Grey Seal`,
      note: `If ThisParameterType yields unknown for a method of a class, the method did not declare this. The class it belongs to is not recorded in the function type.`
    }
  ]
};

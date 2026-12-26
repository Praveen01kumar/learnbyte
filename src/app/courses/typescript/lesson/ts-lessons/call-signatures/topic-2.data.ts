import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Building functions with properties`,
  level: `intermediate`,
  paragraphs: [
    `Describing the type is half the work. How do you create a value that is a function and has properties from the first moment on? Three ways are common, and two of them need no assertion.`,
    `Object.assign takes a function and an object, copies the properties over and returns the function. Its type is the intersection of both, and that fits a type with a call signature. It works in expressions, in factories and for arrow functions.`,
    `The second way: declare a function, or a const with an arrow function, and assign properties to it in the same scope. TypeScript recognises those assignments, often called expando properties, and adds them to the function's type. The third way is an assertion: treat the bare function as the full type and add the properties afterwards. The compiler then believes you even if you forget one.`
  ],
  analogy: `You can buy a pocket knife with all its blades, or a plain knife to which you rivet the blades at home. What you should not do is sell the plain knife with a photo of the full one on the box.`,
  wrongCode: `interface Dice {
  (): number;
  sides: number;
  history: number[];
}

function createDice(sides: number): Dice {
  const roll = () => sides;
  roll.sides = sides;
  return roll;
}`,
  compilerError: `index.ts(10,3): error TS2741: Property 'history' is missing in type '{ (): number; sides: number; }' but required in type 'Dice'.`,
  code: `interface Dice {
  (): number;
  readonly sides: number;
  history: number[];
}

function createDice(sides: number, seed: number): Dice {
  let state = seed;
  const roll = () => {
    state = (state * 7 + 3) % 101;
    const value = (state % sides) + 1;
    roll.history.push(value);
    return value;
  };
  roll.sides = sides;
  roll.history = [] as number[];
  return roll;
}

const d6 = createDice(6, 42);
d6(); d6(); d6();
console.log(d6.sides, d6.history);`,
  compilerResult: `No errors.`,
  output: `6 [ 6, 3, 4 ]`,
  note: `The wrong version forgets history, and the return statement reports it. With as Dice the same mistake would compile and crash at the first roll that pushes into the history.`,
  mistakes: [
    `Using an assertion like const roll = (() => 1) as Dice and adding properties later. A forgotten property goes unnoticed.`,
    `Adding properties to a let variable or from another module. TypeScript only tracks assignments to const functions and function declarations in their own scope.`
  ],
  edgeCases: [
    `Properties on a function belong to that function object. If your factory creates one function per call, each has its own set. A single module-level function shares its state with everyone.`
  ],
  subsections: [
    {
      heading: `2.1 The names a function already uses`,
      level: `intermediate`,
      paragraphs: [
        `Every function comes with name and length. Assigning to them looks innocent, and TypeScript even accepts it as a new property. JavaScript does not: both are read-only on functions, and in strict mode, which every ES module uses, the assignment throws a TypeError. Object.assign fails in the same way, because it assigns too.`,
        `Pick another word, such as label or title. If a type really demands name, for instance because a library reads it, use Object.defineProperty.`
      ],
      analogy: `In an old house the numbers 1 and 2 on the bell board are wired to the lift. You may write your name next to them, but pressing them will still call the lift.`,
      wrongCode: `const greetGuest = (guest: string) => \`Welcome, \${guest}\`;
greetGuest.name = "front desk greeting";
console.log(greetGuest("Ayo"));`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot assign to read only property 'name' of function '(guest) => \`Welcome, \${guest}\`'`,
      code: `interface Greeting {
  (guest: string): string;
  label: string;
}

const greetGuest: Greeting = Object.assign((guest: string) => \`Welcome, \${guest}\`, {
  label: "front desk greeting",
});
Object.defineProperty(greetGuest, "name", { value: "greetGuestAtDesk" });

console.log(greetGuest("Ayo"));
console.log(greetGuest.label, "/", greetGuest.name, "/", greetGuest.length);`,
      compilerResult: `No errors.`,
      output: `Welcome, Ayo
front desk greeting / greetGuestAtDesk / 1`,
      note: `length is the number of declared parameters before the first one with a default. Some libraries read it to decide how to call you, so do not play with it.`
    },
    {
      heading: `2.2 Methods and derived values on the function`,
      level: `intermediate`,
      paragraphs: [
        `Properties can be functions as well, and they usually share private state with the main call through a closure. The type lists them like members of any object. Getters are the exception to watch. Object.assign reads a getter once and copies the value it got, so the function ends up with an ordinary, frozen-in-time property.`,
        `This trips people up. If a property has to be computed at each access, use Object.defineProperty, or expose a method in place of a property. The method is almost always simpler.`
      ],
      analogy: `A photo of the thermometer shows the temperature at the time the photo was taken. If you want to know how warm it is now, you need the thermometer or somebody who goes and looks.`,
      wrongCode: `interface Till {
  (amount: number): void;
  total(): number;
}

const ring: Till = Object.assign((amount: number) => {}, { total: 0 });`,
      compilerError: `index.ts(6,7): error TS2322: Type '((amount: number) => void) & { total: number; }' is not assignable to type 'Till'.
  Types of property 'total' are incompatible.
    Type 'number' is not assignable to type '() => number'.`,
      code: `interface Till {
  (amount: number): void;
  total(): number;
  readonly copiedCount: number;
}

function openTill(): Till {
  const amounts: number[] = [];
  return Object.assign((amount: number) => { amounts.push(amount); }, {
    total: () => amounts.reduce((sum, amount) => sum + amount, 0),
    get copiedCount() {
      return amounts.length;
    },
  });
}

const ring = openTill();
ring(12.5);
ring(7);
console.log("total:", ring.total());
console.log("copiedCount:", ring.copiedCount);`,
      compilerResult: `No errors.`,
      output: `total: 19.5
copiedCount: 0`,
      note: `copiedCount stays 0 because Object.assign read the getter while the till was empty. The type cannot show the difference between a live getter and a copied value.`
    }
  ]
};

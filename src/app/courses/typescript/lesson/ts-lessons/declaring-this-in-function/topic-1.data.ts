import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. The this parameter`,
  level: `beginner`,
  paragraphs: [
    `In an ordinary function, this is decided by the caller. Call lamp.toggle() and this is lamp. Call the same function without an object and, in strict mode, this is undefined. The compiler looks at the function alone and cannot know which of the two will happen. With noImplicitThis, part of strict, it therefore refuses to guess and reports TS2683 when a standalone function uses this without a type.`,
    `The cure is a fake first parameter named this. Write function label(this: Product, currency: string) and inside the body this is a Product. Callers pass only currency. They have to supply the object by other means: by calling the function as a method, or through call, apply or bind.`,
    `Internally the compiler stores the type of this separately from the real parameters. At each call it determines what this would be, and compares it with the declared type. In the emitted JavaScript the parameter is removed, so the function's length does not include it either.`
  ],
  analogy: `A recipe that starts with "in a large pan" does not list the pan among the ingredients. You notice that you need one as soon as you try to cook without it.`,
  wrongCode: `function priceTag(currency: string): string {
  return \`\${this.name}: \${this.price.toFixed(2)} \${currency}\`;
}`,
  compilerError: `index.ts(2,13): error TS2683: 'this' implicitly has type 'any' because it does not have a type annotation.
index.ts(2,27): error TS2683: 'this' implicitly has type 'any' because it does not have a type annotation.`,
  code: `interface Product {
  name: string;
  price: number;
}

function priceTag(this: Product, currency: string): string {
  return \`\${this.name}: \${this.price.toFixed(2)} \${currency}\`;
}

const mug = { name: "Mug", price: 8.5, priceTag };
console.log(mug.priceTag("EUR"));
console.log(priceTag.length);`,
  compilerResult: `No errors.`,
  emittedJs: `function priceTag(currency) {
    return \`\${this.name}: \${this.price.toFixed(2)} \${currency}\`;
}
const mug = { name: "Mug", price: 8.5, priceTag };
console.log(mug.priceTag("EUR"));
console.log(priceTag.length);`,
  output: `Mug: 8.50 EUR
1`,
  note: `Compare the source with the emitted JavaScript. The this parameter has vanished, and currency is the only parameter left.`,
  mistakes: [
    `Passing the object as the first argument: priceTag(mug, "EUR"). this is not a real parameter, and the call fails with too many arguments.`,
    `Declaring this in second place. It must be the first entry in the list.`
  ],
  edgeCases: [
    `Because the parameter is erased, nothing is checked at runtime. JavaScript code that calls the function wrongly still gets the usual TypeError.`
  ],
  subsections: [
    {
      heading: `1.1 One function shared by several objects`,
      level: `beginner`,
      paragraphs: [
        `The parameter is most useful when a function belongs to no particular object. Any object with the right properties can carry it as a method, and the compiler checks each one when the method is called. You describe only the properties that the function reads.`,
        `Note the time of the check. Adding the function to an unsuitable object is not an error. Calling it there is.`
      ],
      analogy: `A tow bar fits every car with the right coupling. You can put it in the boot of a car without one. The trouble starts when you try to pull something.`,
      wrongCode: `function area(this: { width: number; depth: number }): number {
  return this.width * this.depth;
}

const pond = { radius: 3, area };
console.log(pond.area());`,
      compilerError: `index.ts(6,13): error TS2684: The 'this' context of type '{ radius: number; area: (this: { width: number; depth: number; }) => number; }' is not assignable to method's 'this' of type '{ width: number; depth: number; }'.
  Type '{ radius: number; area: (this: { width: number; depth: number; }) => number; }' is missing the following properties from type '{ width: number; depth: number; }': width, depth`,
      code: `function area(this: { width: number; depth: number }): number {
  return this.width * this.depth;
}

const patio = { width: 4, depth: 3, surface: "stone", area };
const bed = { width: 2, depth: 1.5, area };

console.log(patio.area(), bed.area());
console.log([patio, bed].reduce((sum, part) => sum + part.area(), 0));`,
      compilerResult: `No errors.`,
      output: `12 3
15`,
      note: `TS2684 is the number to remember. It always means: the object in front of the dot, or its absence, does not match what the function declared.`
    },
    {
      heading: `1.2 Where this is known without a declaration`,
      level: `beginner`,
      paragraphs: [
        `In many places you need not write anything. Inside a class method, this is the instance. In a method of an object literal, it is the type of that object, or the type expected at that position. The parameter is needed for standalone functions, and wherever you want a check that the compiler does not make by itself.`,
        `A nested function expression starts afresh. Inside a callback written with the word function, this is no longer the object of the method around it, and TS2683 appears. An arrow function has no this of its own and keeps the outer one.`
      ],
      analogy: `In your own flat, "the kitchen" needs no address. On the phone to a plumber it does.`,
      wrongCode: `const choir = {
  hall: "Room 12",
  singers: ["Ona", "Per"],
  invite(): string[] {
    return this.singers.map(function (singer) {
      return \`\${singer}, please come to \${this.hall}\`;
    });
  },
};`,
      compilerError: `index.ts(6,43): error TS2683: 'this' implicitly has type 'any' because it does not have a type annotation.`,
      code: `const choir = {
  hall: "Room 12",
  singers: ["Ona", "Per"],
  invite(): string[] {
    return this.singers.map((singer) => \`\${singer}, please come to \${this.hall}\`);
  },
};

console.log(choir.invite().join("\\n"));`,
      compilerResult: `No errors.`,
      output: `Ona, please come to Room 12
Per, please come to Room 12`,
      note: `An arrow function cannot declare this at all. Write a this parameter there and you get TS2730.`
    }
  ]
};

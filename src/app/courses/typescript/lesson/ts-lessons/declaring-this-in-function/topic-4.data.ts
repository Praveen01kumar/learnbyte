import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Typing this in callbacks`,
  level: `intermediate`,
  paragraphs: [
    `When your function accepts a callback, you decide with which this it will be called. So far you may have left that open. If it is part of the contract, declare it in the callback's type. There are two useful statements: this is a certain object, or this is nothing.`,
    `The first is what the DOM does. addEventListener calls a listener with this set to the element, and the library declares it. In a listener written with function, this has the element's type. Test frameworks and older plugin systems work in a similar way.`,
    `The second statement is written this: void. It says that the callback will be called without an object. A function that needs one is refused at the moment you pass it. That is a check on the receiving side, and it protects the users of your API from the detached method.`
  ],
  analogy: `A babysitter agency states: "you will find food in the fridge" or "bring your own". Both are fine. Silence on the matter leads to a hungry evening.`,
  wrongCode: `class Printer {
  pages = 0;
  print(this: Printer, text: string): void {
    this.pages += text.length;
  }
}

function eachLine(text: string, visit: (this: void, line: string) => void): void {
  text.split("\\n").forEach((line) => visit(line));
}

const printer = new Printer();
eachLine("one\\ntwo", printer.print);`,
  compilerError: `index.ts(13,22): error TS2345: Argument of type '(this: Printer, text: string) => void' is not assignable to parameter of type '(this: void, line: string) => void'.
  The 'this' types of each signature are incompatible.
    Type 'void' is not assignable to type 'Printer'.`,
  code: `class Printer {
  pages = 0;
  print(this: Printer, text: string): void {
    this.pages += 1;
    console.log(\`page \${this.pages}: \${text}\`);
  }
}

function eachLine(text: string, visit: (this: void, line: string) => void): void {
  text.split("\\n").forEach((line) => visit(line));
}

const printer = new Printer();
eachLine("one\\ntwo", (line) => printer.print(line));
console.log(printer.pages);`,
  compilerResult: `No errors.`,
  output: `page 1: one
page 2: two
2`,
  note: `this: void only rejects functions that declare a different this. A class method without a declaration still slips through, so both sides have to cooperate.`,
  mistakes: [
    `Writing this: void and then calling the callback with call and an object.`,
    `Using an arrow function where the library supplies this. The arrow keeps the outer this and never sees the element.`
  ],
  edgeCases: [
    `For a function expression passed to a this: void parameter, any use of this in its body is reported, because void has no properties.`
  ],
  subsections: [
    {
      heading: `4.1 Supplying an object as this`,
      level: `intermediate`,
      paragraphs: [
        `Some small configuration languages read nicely when the callback can say this.title("..."). You declare the type of this in the callback and use call with the right object. Everyone who writes a function expression gets autocomplete after this.`,
        `Today a parameter is the more common choice, as it also works with arrow functions. If you design something new, pass the object as an argument and leave this alone.`
      ],
      analogy: `In a guest kitchen, everything you need is within reach and you simply take it. Being handed each spoon by the host is slower, but you see where it comes from.`,
      wrongCode: `interface MenuBuilder {
  dish(name: string, price: number): void;
}

declare function menu(build: (this: MenuBuilder) => void): string;

menu(function () {
  this.drink("Lemonade", 3);
});`,
      compilerError: `index.ts(8,8): error TS2339: Property 'drink' does not exist on type 'MenuBuilder'.`,
      code: `interface MenuBuilder {
  dish(name: string, price: number): void;
}

function menu(build: (this: MenuBuilder, builder: MenuBuilder) => void): string {
  const lines: string[] = [];
  const builder: MenuBuilder = {
    dish: (name, price) => lines.push(\`\${name} \${price.toFixed(2)}\`),
  };
  build.call(builder, builder);
  return lines.join(" | ");
}

console.log(menu(function () {
  this.dish("Soup", 5.5);
}));
console.log(menu((builder) => builder.dish("Bread", 2)));`,
      compilerResult: `No errors.`,
      output: `Soup 5.50
Bread 2.00`,
      note: `This version offers both. The object is passed as this and as an argument, so arrow functions are not shut out.`
    },
    {
      heading: `4.2 A decorator-free wrapper that keeps this`,
      level: `advanced`,
      paragraphs: [
        `A wrapper around a method must pass this on, otherwise the method fails inside. Give the wrapper a type parameter for this, declare it in the inner function, and forward it with call or apply. Now the wrapped function demands the same object as the original.`,
        `An arrow function would be the wrong choice for the inner function. It would hold on to the this of the place where the wrapper was created.`
      ],
      analogy: `An interpreter at a doctor's appointment repeats what is said, and makes sure that the doctor looks at the patient and not at the interpreter.`,
      wrongCode: `function counted<This, Args extends unknown[], Result>(
  method: (this: This, ...args: Args) => Result,
) {
  let calls = 0;
  return function (this: This, ...args: Args): Result {
    console.log("call", ++calls);
    return method(...args);
  };
}`,
      compilerError: `index.ts(7,12): error TS2684: The 'this' context of type 'void' is not assignable to method's 'this' of type 'This'.
  'This' could be instantiated with an arbitrary type which could be unrelated to 'void'.`,
      code: `function counted<This, Args extends unknown[], Result>(
  method: (this: This, ...args: Args) => Result,
) {
  let calls = 0;
  return function (this: This, ...args: Args): Result {
    console.log("call", ++calls);
    return method.apply(this, args);
  };
}

const thermostat = {
  target: 19,
  warmer: counted(function (this: { target: number }, degrees: number): number {
    this.target += degrees;
    return this.target;
  }),
};

console.log(thermostat.warmer(1));
console.log(thermostat.warmer(0.5));`,
      compilerResult: `No errors.`,
      output: `call 1
20
call 2
20.5`,
      note: `The compiler finds the forgotten this in the wrong version, since method declares This and is called without an object. Without the declaration it would have compiled.`
    }
  ]
};

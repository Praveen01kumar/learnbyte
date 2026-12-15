import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Typing parameters and return values`,
  level: `beginner`,
  paragraphs: [
    `A function has two halves: what goes in and what comes out. TypeScript checks both. Every call is compared against the parameter list, and every return statement is compared against the return type. Parameters are the half you usually have to annotate yourself, because the compiler has no way to guess what callers will pass. The return type is the half it can normally work out on its own.`,
    `Internally the checker builds a signature for each function: an ordered list of parameters with their types, plus a result type. At a call site it counts the arguments first, then asks whether each argument type is assignable to the matching parameter type. Inside the body it checks every return expression against the declared result type, or, when you did not write one, it collects the types of all the return expressions into a union and uses that. None of this survives compilation. tsc deletes the annotations and writes out the plain JavaScript function that was hiding underneath.`,
    `The syntax is small. Each parameter gets a colon and a type, and the return type goes after the closing parenthesis: function name(a: number, b: number): number. Arrow functions use the same placement before the arrow. If a function never returns a value you care about, the return type is void. That is all the grammar you need for this first topic; the next five topics pile features on top of it.`
  ],
  analogy: `Think of a parcel counter at the post office. The clerk has a form with a slot for each thing you hand over: weight, destination, speed. A parcel that does not fit a slot is refused at the counter, not three days later at the destination. The receipt you get back is the return type: you know what it will look like before you walk away.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES5",
    "module": "commonjs",
    "strict": true
  }
}`,
  code: `function addTax(amount: number, ratePercent: number): number {
  return amount + (amount * ratePercent) / 100;
}

const addServiceFee = (amount: number, fee: number): number => amount + fee;

console.log(addTax(2500, 18));
console.log(addServiceFee(2500, 150));`,
  compilerResult: `No errors. With target ES5 the arrow function is rewritten as a function expression and const becomes var.`,
  emittedJs: `"use strict";
function addTax(amount, ratePercent) {
    return amount + (amount * ratePercent) / 100;
}
var addServiceFee = function (amount, fee) { return amount + fee; };
console.log(addTax(2500, 18));
console.log(addServiceFee(2500, 150));`,
  output: `2950
2650`,
  wrongCode: `function addTax(amount: number, ratePercent: number): number {
  return amount + (amount * ratePercent) / 100;
}

addTax(2500);
addTax("2500", 18);`,
  compilerError: `index.ts(5,1): error TS2554: Expected 2 arguments, but got 1.
index.ts(6,8): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
  note: `Plain JavaScript would happily run addTax(2500) and hand you NaN. TypeScript turns both mistakes into compile errors before a single line executes.`,
  mistakes: [
    `Passing too many arguments and assuming the extras are ignored. JavaScript ignores them at runtime, but TypeScript reports TS2554 (Expected 2 arguments, but got 3) because an extra argument usually means you are calling the wrong function.`,
    `Writing Number, String or Boolean (capital letters) as the parameter type. Those are the wrapper object types; use number, string and boolean.`,
    `Annotating the parameters but leaving a risky return type to inference in a public function. A later edit can quietly change the result type for every caller.`
  ],
  edgeCases: [
    `NaN, Infinity and -0 are all plain numbers to the type checker. A parameter typed number does not guarantee a usable amount; validate at the boundary if the value comes from user input.`,
    `Parameter names are for humans and for editor tooltips. Renaming amount to price changes nothing for callers, because JavaScript passes arguments by position.`,
    `Performance note: types cost nothing at runtime, but an enormous inferred return type in an exported function slows declaration emit. Annotating public functions keeps builds quick.`
  ],
  subsections: [
    {
      heading: `1.1 Function declarations, expressions and arrow functions`,
      level: `beginner`,
      paragraphs: [
        `JavaScript gives you three ordinary ways to write a function. A declaration starts with the function keyword and a name. An expression is a function value assigned to a variable, usually a const. An arrow function is a shorter expression with no function keyword, no own this and no own arguments object. TypeScript gives all three exactly the same kind of type, so the choice is about style and about when the function becomes available.`,
        `The timing difference is hoisting. A declaration is processed when its scope is entered, so you can call it on a line above where it is written. A const holding a function does not exist until execution reaches that line. In plain JavaScript, calling it early throws a ReferenceError from the temporal dead zone. TypeScript catches the obvious version of this at compile time and reports TS2448, which is nicer than finding out in production.`,
        `One honest limit: the check only works when the call and the declaration sit in the same scope, in straight-line order. If an earlier function merely mentions the const inside its own body, the compiler assumes it will be called later and stays quiet. That is usually right, and now and then it is wrong.`
      ],
      analogy: `A declaration is like a menu printed on the restaurant door: you can read it before you walk in. An expression is a special the chef announces once the kitchen gets to it. Ordering the special before the chef has announced it gets you a blank look.`,
      code: `console.log(roundOff(1234.5678)); // fine, declarations are hoisted

function roundOff(value: number): number {
  return Math.round(value * 100) / 100;
}

const withDiscount = function (price: number, percent: number): number {
  return price - (price * percent) / 100;
};

const withFee = (price: number, fee: number): number => price + fee;

console.log(withDiscount(1000, 15));
console.log(withFee(1000, 75));`,
      compilerResult: `No errors. All three forms get the same kind of function type.`,
      emittedJs: `"use strict";
console.log(roundOff(1234.5678)); // fine, declarations are hoisted
function roundOff(value) {
    return Math.round(value * 100) / 100;
}
const withDiscount = function (price, percent) {
    return price - (price * percent) / 100;
};
const withFee = (price, fee) => price + fee;
console.log(withDiscount(1000, 15));
console.log(withFee(1000, 75));`,
      output: `1234.57
850
1075`,
      wrongCode: `console.log(serviceFee(400));

const serviceFee = (base: number): number => base * 0.05;`,
      compilerError: `index.ts(1,13): error TS2448: Block-scoped variable 'serviceFee' used before its declaration.
index.ts(1,13): error TS2454: Variable 'serviceFee' is used before being assigned.`,
      note: `With target ES2022 the emitted arrow stays an arrow. Only types are erased; the three forms keep their different runtime behaviour.`
    },
    {
      heading: `1.2 Parameter annotations and the implicit any error`,
      level: `beginner`,
      paragraphs: [
        `Every parameter should carry a type annotation. Without one the compiler has no information, so it falls back to any, which means "anything goes". Under strict (specifically noImplicitAny) that fallback is an error: TS7006, Parameter 'x' implicitly has an 'any' type. Turning strict off makes the error go away, but it also makes every unannotated parameter a hole that lets wrong types flow straight through your program.`,
        `There is one important exception. When a function is written in a place where the compiler already knows the expected function type, it fills the parameter types in for you. That is called contextual typing. The callback you hand to an array method is the classic case: the array knows its element type, so the arrow function parameter is inferred without you writing it.`,
        `So the rule of thumb is simple. Annotate the parameters of every function you declare on its own, including arrow functions assigned to a variable. Skip the annotation for small inline callbacks where the context supplies the type, and hover over the parameter in your editor to confirm what it inferred.`
      ],
      analogy: `A registration form with blank boxes accepts a phone number in the surname field, and nobody notices until a letter goes astray. Labelled boxes with a format hint stop that at the front desk. The blank form is any; the labelled one is a parameter annotation.`,
      code: `function lineTotal(quantity: number, unitPrice: number): number {
  return quantity * unitPrice;
}

const unitPrices = [499, 1299, 250];
// price is inferred as number from the array's element type
const gstPrices = unitPrices.map((price) => Math.round(price * 1.18));

console.log(lineTotal(3, 499));
console.log(gstPrices);`,
      compilerResult: `No errors. Hovering over price in the callback shows number, taken from the array.`,
      output: `1497
[ 589, 1533, 295 ]`,
      wrongCode: `function lineTotal(quantity, unitPrice) {
  return quantity * unitPrice;
}`,
      compilerError: `index.ts(1,20): error TS7006: Parameter 'quantity' implicitly has an 'any' type.
index.ts(1,30): error TS7006: Parameter 'unitPrice' implicitly has an 'any' type.`,
      note: `Writing quantity: any to make TS7006 disappear is the same as having no types. Use a real type, or unknown if you truly cannot know (that has its own lesson).`
    },
    {
      heading: `1.3 Return types: inference versus annotation`,
      level: `beginner`,
      paragraphs: [
        `If you leave out a return type, the compiler infers it from the body. It looks at every return statement and unions the types it finds. A function that returns a string on one path and a number on another gets string | number, and every caller has to deal with both. That is inference doing its job, not a bug, but it is easy to create such a union by accident.`,
        `An explicit annotation turns the return type into a contract. The checker now compares each return expression against it and reports the problem at the offending return line, instead of leaving you to discover a mismatched type three files away. For exported functions and anything with more than one return path, I annotate. For a tiny arrow function passed to map, I let inference run, because the annotation would only repeat the body.`,
        `There is also a build-speed angle. In a library, inferred return types are written into the generated declaration files, and a large inferred object type can make those files huge and slow to produce. A short annotation keeps them readable.`
      ],
      analogy: `A shop's price list states the currency up front. You could work it out by reading every line, but printing it at the top means nobody has to guess, and a line quoted in a different currency stands out at once.`,
      code: `function taxBand(income: number) {
  if (income > 1_000_000) return "high";
  if (income > 500_000) return "mid";
  return "low";
}

function parseAmount(text: string): number | null {
  const value = Number(text);
  return Number.isNaN(value) ? null : value;
}

console.log(taxBand(750_000));
console.log(parseAmount("12.5"), parseAmount("abc"));`,
      compilerResult: `No errors. Inferred return type of taxBand, as tsc --declaration prints it: "high" | "low" | "mid".`,
      output: `mid
12.5 null`,
      wrongCode: `function parseAmount(text: string): number {
  const value = Number(text);
  if (Number.isNaN(value)) {
    return "not a number";
  }
  return value;
}`,
      compilerError: `index.ts(4,5): error TS2322: Type 'string' is not assignable to type 'number'.`,
      note: `When the honest answer is "sometimes nothing", put null or undefined in the return type. Callers are then forced to handle it.`
    },
    {
      heading: `1.4 void, early returns and noImplicitReturns`,
      level: `beginner`,
      paragraphs: [
        `void is the return type of a function that does something rather than computes something: it logs, writes to a list, sends a request. A bare return; is allowed in such a function and makes a handy early exit. The type says "do not use the result". At runtime the function still returns undefined, as all JavaScript functions do when they run off the end.`,
        `Trouble starts in functions that do return a value on some paths and silently fall off the end on others. The caller receives undefined from the forgotten path. The flag noImplicitReturns, which is not part of strict, reports it as TS7030: Not all code paths return a value. If you annotated the return type as plain number, you get TS2366 instead, since undefined is not a number. Either way you are being told that one branch forgot to answer.`,
        `Turn noImplicitReturns on in every project. It costs nothing and it catches the kind of bug that appears when somebody adds an else-if branch and forgets what the function promised.`
      ],
      analogy: `A cashier who hands you a receipt after most sales but occasionally just nods and turns to the next customer. You only find out you have no receipt when the refund desk asks for it.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "strict": true,
    "noImplicitReturns": true
  }
}`,
      code: `function discountFor(total: number): number {
  if (total >= 5000) {
    return 10;
  }
  if (total >= 2000) {
    return 5;
  }
  return 0;
}

function printReceipt(total: number): void {
  if (total <= 0) {
    return;
  }
  const payable = total - (total * discountFor(total)) / 100;
  console.log("Total due: " + payable);
}

printReceipt(0);
printReceipt(2400);
printReceipt(6000);`,
      compilerResult: `No errors, even with noImplicitReturns on. The bare return in printReceipt is fine because its type is void.`,
      output: `Total due: 2280
Total due: 5400`,
      wrongCode: `function discountFor(total: number) {
  if (total >= 5000) {
    return 10;
  }
  if (total >= 2000) {
    return 5;
  }
}`,
      compilerError: `index.ts(1,10): error TS7030: Not all code paths return a value.`,
      note: `Annotating the return type as number would change the message to TS2366, Function lacks ending return statement and return type does not include 'undefined'. Same bug, different code.`
    }
  ]
};

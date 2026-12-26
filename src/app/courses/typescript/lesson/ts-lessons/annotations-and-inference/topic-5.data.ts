import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Contextual typing: types that come from where the code sits`,
  level: `intermediate`,
  paragraphs: [
    `Contextual typing is inference running the other way round. Instead of working out a type from what an expression is, the compiler works it out from where the expression appears. When you pass an arrow function to orders.filter, the checker already knows that filter wants a function whose first parameter is an element of the array. So the parameter of your arrow gets that element type without you writing a thing. The same thing happens when you assign to a typed variable, return from an annotated function, or put a function inside an object literal whose type is known.`,
    `Mechanically, the checker passes an optional "contextual type" down while it checks an expression. For a function expression, that context supplies a contextual signature, and any parameter you left unannotated takes its type from the signature. Parameters you did annotate are checked against it instead. If there is no contextual type at all, as with a function stored in a fresh const, there is nothing to copy from and the parameter becomes an implicit any, which strict mode reports as TS7006. This is why the same arrow function compiles in one position and fails in another.`,
    `Context also reaches the literals inside the expression. A string literal sitting where a union of strings is expected stays a literal. An array literal sitting where a tuple is expected becomes a tuple. Neither would happen if the same literal were stored in an untyped variable first. Most of the "why does this work here but not there?" questions in everyday TypeScript come down to the presence or absence of a context.`
  ],
  analogy: `A new waiter does not need to be told the dish names for the table they are serving, because the order slip in their hand already lists them. The same waiter taken away from the slip and asked to "go and describe what they carry" has nothing to go on, and would have to be given the list explicitly.`,
  wrongCode: `const orders = [
  { drink: 'latte', cups: 2 },
  { drink: 'mocha', cups: 1 }
];
const labels = orders.map(order => order.cupz + ' x ' + order.drink);`,
  compilerError: `index.ts(5,42): error TS2339: Property 'cupz' does not exist on type '{ drink: string; cups: number; }'.`,
  code: `const orders = [
  { drink: 'latte', cups: 2 },
  { drink: 'mocha', cups: 1 },
  { drink: 'tea', cups: 4 }
];

const bigOrders = orders.filter(order => order.cups > 1);
const labels = bigOrders.map(order => order.cups + ' x ' + order.drink);

console.log(labels);`,
  compilerResult: `No errors. In both callbacks, order is contextually typed as { drink: string; cups: number; } although it was never annotated.`,
  output: `[ '2 x latte', '4 x tea' ]`,
  note: `The misspelt cupz is caught because order has a real type. Without contextual typing that parameter would be any and the typo would turn into undefined at runtime.`,
  mistakes: [
    `Moving a callback into its own const and expecting it to keep its parameter types. The context stays behind in the call that used to hold it.`,
    `Annotating a callback parameter with a type that does not match the context, such as (price: string) over a number array. That is an error against the callback's expected signature.`,
    `Assuming contextual typing works through any. If the target is typed any, the context supplies nothing and the parameters become implicit any again.`
  ],
  edgeCases: [
    `In the browser, button.addEventListener('click', event => ...) gives event the type MouseEvent, because the string 'click' selects a signature from the event map. The context depends on the earlier arguments.`,
    `Generic callbacks add a twist. In numbers.map(n => String(n)) the parameter is contextually typed from the array, and the map's own type parameter is then inferred from what your callback returns.`
  ],
  subsections: [
    {
      heading: `5.1 Callbacks, array methods and event-style handlers`,
      level: `intermediate`,
      paragraphs: [
        `Array methods such as map, filter, find and reduce are the first place most people meet contextual typing, but your own code can use it just as well. Declare a function type for the handler once, take it as a parameter, and every caller passes a bare arrow with no annotations. The parameter types always agree with the declaration, because there is only one place where they are written.`,
        `If you do annotate a callback parameter, it has to be compatible with what the context allows. Writing (event: string) over a listener that receives an object is rejected, and the message reads as a chain: first the argument is not assignable, then the parameters are incompatible, then the specific types clash. Read such chains from the bottom upwards. The last line usually names the actual mismatch.`
      ],
      analogy: `A cinema usher holds a standard seating chart. Any new usher gets the same chart and fills it in the same way, and a colleague who brings their own different chart quickly finds that it does not match the room.`,
      wrongCode: `type OrderListener = (event: { drink: string; cups: number }) => void;
const listeners: OrderListener[] = [];

function onOrder(listener: OrderListener): void {
  listeners.push(listener);
}

onOrder((event: string) => console.log(event));`,
      compilerError: `index.ts(8,9): error TS2345: Argument of type '(event: string) => void' is not assignable to parameter of type 'OrderListener'.
  Types of parameters 'event' and 'event' are incompatible.
    Type '{ drink: string; cups: number; }' is not assignable to type 'string'.`,
      code: `type OrderListener = (event: { drink: string; cups: number }) => void;
const listeners: OrderListener[] = [];

function onOrder(listener: OrderListener): void {
  listeners.push(listener);
}

function placeOrder(drink: string, cups: number): void {
  for (const listener of listeners) listener({ drink, cups });
}

onOrder(event => console.log('barista sees', event.cups, event.drink));
onOrder(({ drink }) => console.log('display shows', drink.toUpperCase()));
placeOrder('flat white', 2);`,
      compilerResult: `No errors. Neither arrow function has a single annotation, and both are fully checked.`,
      output: `barista sees 2 flat white
display shows FLAT WHITE`,
      note: `Destructuring in the parameter list works with contextual typing too. The pattern is matched against the context, and each binding gets the property's type.`
    },
    {
      heading: `5.2 Typed targets: object-literal methods, return positions and this`,
      level: `intermediate`,
      paragraphs: [
        `A function does not have to be an argument to receive a context. If you assign an object literal to a variable with a declared type, each method in the literal is contextually typed from the matching member of that type. The same applies to the expression after a return statement when the enclosing function has a return annotation: the returned object literal is checked against the declared type, and function members inside it get their parameters from it.`,
        `The contextual type also decides what this means inside those methods. In an object literal that has a contextual type, this refers to that type, so this.perKm below is a number and a typo would be reported. Under noImplicitThis (part of strict) a free-standing function that uses this without any context gets TS2683, since nothing says what this is. Arrow functions are different again: they capture this from the surrounding scope and never get one from the object.`
      ],
      analogy: `A franchise kitchen uses a fixed recipe card for each dish. Whoever stands at the stove, the card tells them what ingredients to expect and what "the sauce" refers to, and a cook who reads "the sauce" as something else is quickly spotted.`,
      wrongCode: `type FeeRule = { perKm: number; fee(km: number): number };

const bikeRule: FeeRule = {
  perKm: 0.8,
  fee(km) { return km.toUpperCase(); }
};`,
      compilerError: `index.ts(5,23): error TS2339: Property 'toUpperCase' does not exist on type 'number'.`,
      code: `type FeeRule = { perKm: number; fee(km: number): number };

const bikeRule: FeeRule = {
  perKm: 0.8,
  fee(km) { return km * this.perKm; }
};

function makeRule(base: number): FeeRule {
  return { perKm: base, fee: km => km * base };
}

console.log(bikeRule.fee(10), makeRule(1.5).fee(4));`,
      compilerResult: `No errors. The parameter km is a number in both rules and this.perKm is a number inside the method. makeRule gets its context from the return annotation.`,
      output: `8 6`,
      note: `If you remove the annotation on bikeRule, the context disappears and km becomes an implicit any (TS7006). The annotation on the variable is what feeds the method.`
    },
    {
      heading: `5.3 When the context is lost: extracted callbacks and TS7006`,
      level: `intermediate`,
      paragraphs: [
        `The classic breakage looks like a harmless refactor. You have prices.map(price => price * 1.25) and you pull the arrow into a named constant to reuse it. The compiler then sees an arrow function in a declaration with no type to copy from, and the parameter becomes an implicit any. Under strict that is TS7006, and the error is reported on the parameter, not on the map call that uses it.`,
        `There are two honest fixes. One is to annotate the parameter (and the return type if it matters), which turns the arrow into a self-contained function. The other is to give the constant a function type, so that the arrow gets its context from the declaration instead. The first is simpler and usually right. The second pays off when the same function type is used in several places and you want one definition to rule them all.`
      ],
      analogy: `Photocopying one page out of a form and pinning it to the wall. The page made sense while it was attached to the rest of the form that explained what each field meant. On its own it just asks for "amount", and nobody knows the units.`,
      wrongCode: `const prices = [3.5, 4, 5.25];
const addVat = price => price * 1.25;
console.log(prices.map(addVat));`,
      compilerError: `index.ts(2,16): error TS7006: Parameter 'price' implicitly has an 'any' type.`,
      code: `const prices = [3.5, 4, 5.25];

const addVat = (price: number): number => price * 1.25;
const halve: (price: number) => number = price => price / 2;

console.log(prices.map(addVat));
console.log(prices.map(halve));`,
      compilerResult: `No errors. addVat carries its own annotations; halve takes its parameter type from the declared function type.`,
      output: `[ 4.375, 5, 6.5625 ]
[ 1.75, 2, 2.625 ]`,
      note: `The editor often shows the problem as a squiggle under the parameter of the extracted function, not under the call that needs it. Look at where the function is declared.`
    },
    {
      heading: `5.4 Contextual typing of literals, unions and tuples`,
      level: `advanced`,
      paragraphs: [
        `A context can keep a literal alive. In quote({ speed: 'express', km: 5 }) the string 'express' sits where the type Speed (a union of two strings) is expected, so it stays the literal type "express" and the call is accepted. If you first store the very same object in a const without a type, the property widens to string, because there is no context any more, and the later call fails with a long message chain that ends in "Type 'string' is not assignable to type 'Speed'".`,
        `Tuples follow the same logic. A nested array literal such as [['depot', 0], ['station', 4]] is inferred as (string | number)[][] when there is no context. When the target is annotated as [string, number][], each inner array is read as a tuple of exactly that shape. This is another reason to put an annotation on the variable instead of fixing things at the call site with assertions: the context does the conversion for free and checks it at the same time.`
      ],
      analogy: `At a ticket booth a form with tick boxes for "adult" or "child" makes you choose one of those two words. If you write "grown-up" on a blank sheet and hand it over later, the clerk cannot tell that you meant "adult".`,
      wrongCode: `type Speed = 'standard' | 'express';
type FeeRequest = { speed: Speed; km: number };

function quote(request: FeeRequest): number {
  return request.km * (request.speed === 'express' ? 1.5 : 0.8);
}

const saved = { speed: 'express', km: 5 };
console.log(quote(saved));`,
      compilerError: `index.ts(9,19): error TS2345: Argument of type '{ speed: string; km: number; }' is not assignable to parameter of type 'FeeRequest'.
  Types of property 'speed' are incompatible.
    Type 'string' is not assignable to type 'Speed'.`,
      code: `type Speed = 'standard' | 'express';
type FeeRequest = { speed: Speed; km: number };

function quote(request: FeeRequest): number {
  return request.km * (request.speed === 'express' ? 1.5 : 0.8);
}

const saved: FeeRequest = { speed: 'express', km: 5 };
const stops: [string, number][] = [['depot', 0], ['station', 4]];

console.log(quote(saved), quote({ speed: 'standard', km: 10 }), stops[1][0]);`,
      compilerResult: `No errors. The literal 'express' keeps its type through the annotation on saved, and each inner array of stops is a [string, number] tuple.`,
      output: `7.5 8 station`,
      note: `Passing the object inline, as in the second quote call, works without any annotation at all, because the parameter type is the context.`
    }
  ]
};

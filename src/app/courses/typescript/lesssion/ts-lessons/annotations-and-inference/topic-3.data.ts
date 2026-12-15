import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. When to annotate and when to let TypeScript infer`,
  level: `intermediate`,
  paragraphs: [
    `The working rule used by most experienced teams is short: annotate at the boundaries and let inference handle the middle. Boundaries are the places where a value crosses from one piece of code to another, or where the compiler has nothing to infer from. That covers function parameters, return types of exported functions, class fields, exported constants and anything declared empty. Inside a function body, local variables almost always have an initialiser that says everything the reader needs to know, so an annotation there is clutter.`,
    `The reason to annotate a boundary has less to do with the compiler and more to do with where errors show up. Imagine a total calculator that quietly starts returning a string after somebody edits it. With an inferred return type the function still compiles, and the complaint surfaces in whatever distant caller first treats the result as a number. With a return annotation the complaint lands on the exact return statement that is wrong, in the file that was just edited. An annotation moves the error to the definition site, which is where you can fix it.`,
    `Then there is the safety net. The noImplicitAny flag, part of the strict family, turns every "I could not work out a type, so I fell back to any" moment into an error. It is what makes unannotated parameters a compile failure (TS7006) and what flags variables whose type cannot be tracked (TS7005 and TS7034). Without the flag those cases would silently become any, and any switches checking off. So the flag is how you find out where inference ran out and an annotation is required.`
  ],
  analogy: `A hospital keeps clear forms at the doors between departments and lets the nurses scribble however they like on their own clipboards. Inside the ward nobody needs a template, but whatever is handed to the next team must follow the standard form, otherwise mistakes show up in the wrong department days later.`,
  wrongCode: `function cartTotal(prices, taxRate) {
  let subtotal = 0;
  for (const price of prices) {
    subtotal += price;
  }
  return subtotal + subtotal * taxRate;
}`,
  compilerError: `index.ts(1,20): error TS7006: Parameter 'prices' implicitly has an 'any' type.
index.ts(1,28): error TS7006: Parameter 'taxRate' implicitly has an 'any' type.`,
  code: `function cartTotal(prices: number[], taxRate: number): number {
  let subtotal = 0;
  for (const price of prices) {
    subtotal += price;
  }
  const tax = subtotal * taxRate;
  return subtotal + tax;
}

console.log(cartTotal([12, 8.5, 4.5], 0.1));`,
  compilerResult: `No errors. The parameters and return type are annotated; subtotal, price and tax are all inferred as number.`,
  output: `27.5`,
  note: `Notice that the annotations appear exactly once per function: on the way in and on the way out. The body needs none.`,
  mistakes: [
    `Annotating every local variable "for clarity". It repeats what the initialiser already says and hides the few annotations that do matter.`,
    `Silencing TS7006 by typing the parameter as any. The error was telling you that a boundary needed a real type.`,
    `Leaving the return type of an exported function to inference. A harmless-looking edit inside the body then changes the public type for every caller.`,
    `Turning noImplicitAny off to get a migration compiling, and never turning it back on.`
  ],
  edgeCases: [
    `noImplicitAny reports only the places where inference failed. A parameter that is contextually typed, such as the callback in prices.map(p => p * 2), has a type and needs no annotation (topic 5).`,
    `With the flag off, an unannotated parameter is silently any, and so is everything computed from it. One missing annotation can quietly unprotect a whole call chain.`
  ],
  subsections: [
    {
      heading: `3.1 Annotating parameters, exported constants and public return types`,
      level: `intermediate`,
      paragraphs: [
        `Parameters come first because they are the one place where inference has nothing to work with. A function cannot know what callers will pass, so you tell it. Exported functions deserve return annotations next. The return type of a public function is a contract, and writing it down means the contract only changes when you change that line on purpose, never as a side effect of editing the body.`,
        `The same thinking applies to class fields and exported constants. A field declared without an initialiser has nothing to infer from, so it needs a type. An exported constant, such as a free-delivery threshold, is read by code in other files. If you write const LIMIT = 50, its type is the literal 50, which is usually narrower than you want to publish. Annotate it as number if the value may change, and leave it alone if the exact literal is part of the design.`
      ],
      analogy: `A restaurant's printed menu is the contract with customers: it lists each dish with its price. The kitchen can change the recipe whenever it likes, but a dish that suddenly arrives with a different price than the menu states is a complaint at the till, and nobody can tell which cook caused it.`,
      wrongCode: `function lineTotal(unitPrice: number, quantity: number): number {
  return (unitPrice * quantity).toFixed(2);
}`,
      compilerError: `index.ts(2,3): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `export const FREE_DELIVERY_FROM: number = 50;

export function lineTotal(unitPrice: number, quantity: number): number {
  return Math.round(unitPrice * quantity * 100) / 100;
}

console.log(lineTotal(3.333, 3), FREE_DELIVERY_FROM);`,
      compilerResult: `No errors. The wrong version fails on its own return statement because the annotation said number and toFixed gives back a string.`,
      output: `10 50`,
      note: `Without the return annotation the wrong version compiles. The string would only be noticed by a caller that tried to add it to a number, possibly in another file.`
    },
    {
      heading: `3.2 Empty containers: [], {} and null initialisers`,
      level: `intermediate`,
      paragraphs: [
        `An empty literal carries almost no information, so the type the checker picks from it is often useless. Inside an object literal, the property items: [] is typed as never[], an array that can never hold anything. The checker is being logical: it saw no elements, so no element type can be proven. The first push then fails, because a string cannot go into never.`,
        `A bare {} is just as unhelpful. The checker gives it the type "object with no known properties", so reading or writing lookup.latte is an error (TS2339). And a property initialised to null is typed null, which cannot be replaced by a string or number later. In every one of these cases the fix is the same: write the type you actually intend, either on the variable or on the property, and the empty value becomes a perfectly good starting point.`
      ],
      analogy: `An empty toolbox gives you no clue what tools will be put in it. Someone has to write on the lid "screwdrivers and wrenches" before the first tool arrives, or the box can only be described as holding nothing at all.`,
      wrongCode: `const cart = { items: [], coupon: null };
cart.items.push('mug');`,
      compilerError: `index.ts(2,17): error TS2345: Argument of type 'string' is not assignable to parameter of type 'never'.`,
      code: `type Cart = { items: string[]; coupon: string | null };

const cart: Cart = { items: [], coupon: null };
cart.items.push('mug');
cart.coupon = 'WELCOME5';

console.log(cart.items, cart.coupon);`,
      compilerResult: `No errors. With the annotation, items is string[] and coupon accepts either a string or null.`,
      output: `[ 'mug' ] WELCOME5`,
      note: `This is the most common reason people reach for an annotation on a local variable, and it is a good one: the initialiser is empty, so the annotation is the only source of the type.`
    },
    {
      heading: `3.3 Uninitialised let, evolving types and TS7034`,
      level: `intermediate`,
      paragraphs: [
        `When you declare let deliveryFee; with no annotation and no value, the compiler does something unusual. Instead of fixing the type as any straight away, it lets the variable's type evolve. After deliveryFee = 4.5 the checker treats it as number, and a few lines later after an assignment of a string it treats it as string. Empty array literals behave the same way: const lines = [] starts as an array of nothing in particular and becomes string[] once you push a string. This is called control-flow typing of implicit any, and it only kicks in under noImplicitAny.`,
        `The catch is that the tracking works only along a straight path of code the compiler can follow. The moment the variable is captured by a closure, the compiler cannot know when the closure will run or what the variable will hold by then, so it gives up. You get TS7034 on the declaration ("implicitly has type 'any' in some locations where its type cannot be determined") and TS7005 on each use inside the closure. The cure is to write the type on the declaration, usually as a union with undefined if the first assignment comes later.`
      ],
      analogy: `A whiteboard in the kitchen where the chef scribbles the current special. If you read it right after it was written you know what it says. If you hand somebody a note saying "read the whiteboard later", you can no longer promise what they will find there.`,
      wrongCode: `let deliveryFee;
const describeFee = () => 'fee: ' + deliveryFee;
deliveryFee = 4.5;
console.log(describeFee());`,
      compilerError: `index.ts(1,5): error TS7034: Variable 'deliveryFee' implicitly has type 'any' in some locations where its type cannot be determined.
index.ts(2,37): error TS7005: Variable 'deliveryFee' implicitly has an 'any' type.`,
      code: `let deliveryFee: number | undefined;
const describeFee = () => 'fee: ' + deliveryFee;
deliveryFee = 4.5;
console.log(describeFee());

const lines = [];
lines.push('latte');
lines.push('mocha');
console.log(lines.length, lines[0].toUpperCase());`,
      compilerResult: `No errors. The evolving array is string[] by the time lines[0] is read, so toUpperCase is allowed.`,
      output: `fee: 4.5
2 LATTE`,
      note: `If you hover lines on the first line you will see any[]. Hover it after the pushes and it is string[]. The type is different at different places in the same function.`
    },
    {
      heading: `3.4 Over-annotation, widening by annotation and declaration emit`,
      level: `intermediate`,
      paragraphs: [
        `Annotations can do harm. The most common harm is noise: const hoursOpen: number[] = [9, 17] says what the initialiser already says, and a screen full of these makes the one annotation that matters hard to spot. The more subtle harm is that an annotation replaces the inferred type, and the declared type is often wider. Write const shopStatus: string = 'open' and the variable is a plain string, not the literal "open" that inference would have kept.`,
        `Later on that bites. A function that expects the union "open" | "closed" refuses your string, because the compiler no longer remembers which string it is. The fix is to drop the annotation or narrow it to the union. A last practical point concerns library authors. When tsc writes declaration files it has to print every exported inferred type, and for big or deeply nested types that is slow and sometimes impossible. It reports TS2742 when the inferred type needs a name from a module the consumer cannot reach. Explicit annotations on exported members shorten the work.`
      ],
      analogy: `Labelling a drawer "kitchen stuff" when it only ever holds teaspoons loses information. Anyone looking for a teaspoon now has to open the drawer to check, whereas the label "teaspoons" would have told them straight away.`,
      wrongCode: `type Status = 'open' | 'closed';

const shopStatus: string = 'open';
const current: Status = shopStatus;`,
      compilerError: `index.ts(4,7): error TS2322: Type 'string' is not assignable to type 'Status'.`,
      code: `type Status = 'open' | 'closed';

const shopStatus = 'open';
const current: Status = shopStatus;
const hoursOpen = [9, 17];

console.log(current, hoursOpen[1] - hoursOpen[0]);`,
      compilerResult: `No errors. shopStatus keeps the literal type "open" because nothing replaced the inferred type.`,
      output: `open 8`,
      note: `Rule of thumb: if the annotation says exactly what inference would have said, delete it. If it says something different, make sure that is what you meant.`
    }
  ]
};

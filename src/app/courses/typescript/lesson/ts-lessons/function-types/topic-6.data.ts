import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Advanced function typing: this, type guards, recursion and callable objects`,
  level: `advanced`,
  paragraphs: [
    `The earlier topics covered what you pass in and what you get out. The advanced corners of function typing are about relationships a plain signature cannot express: what this is when the function runs, which type a boolean check has just proved, how a function that calls itself describes its own result, and how a function can carry data around like an object. None of it is exotic. You will meet each of these the first time you pass a method as a callback or filter an array of mixed shapes.`,
    `Each feature has a different internal mechanism. A this parameter is a fake first parameter that exists only in the type system and is checked against the receiver at each call. A type predicate or assertion signature feeds control-flow analysis: after the call, the variable's narrowed type is recomputed. Recursion is different. To check the body, the compiler needs the return type; to know the return type, it needs the body; if you do not break that circle with an annotation, it gives up and uses any, which noImplicitAny reports as TS7023.`,
    `Treat these tools with respect. Predicates and assertion signatures are promises the compiler cannot verify: if your function returns true for the wrong values, the narrowing is simply wrong and nothing will stop it. Use them where a small, well-tested function guards the type, and keep them next to the data definitions they serve.`
  ],
  analogy: `A bank teller window with a sign that reads "this counter serves business accounts only" is a this parameter: the rule is about who is standing at the counter, not about the form you hand in. A stamp that says "checked and verified" is a type guard: everyone downstream trusts it, so a careless stamping clerk causes trouble far from the desk.`,
  code: `interface Charge {
  label: string;
  amount: number;
  parts?: Charge[];
}

function totalOf(charge: Charge): number {
  const partsTotal = (charge.parts ?? []).reduce((sum, part) => sum + totalOf(part), 0);
  return charge.amount + partsTotal;
}

const setup: Charge = {
  label: "Setup",
  amount: 1000,
  parts: [
    { label: "Cabling", amount: 250 },
    { label: "Router", amount: 400, parts: [{ label: "Warranty", amount: 99 }] },
  ],
};

console.log(totalOf(setup));`,
  compilerResult: `No errors. The explicit : number on totalOf is what lets the compiler check the recursive call inside reduce.`,
  output: `1749`,
  wrongCode: `interface Charge {
  label: string;
  amount: number;
  parts?: Charge[];
}

function totalOf(charge: Charge) {
  const partsTotal = (charge.parts ?? []).reduce((sum, part) => sum + totalOf(part), 0);
  return charge.amount + partsTotal;
}`,
  compilerError: `index.ts(7,10): error TS7023: 'totalOf' implicitly has return type 'any' because it does not have a return type annotation and is referenced directly or indirectly in one of its return expressions.
index.ts(8,9): error TS7022: 'partsTotal' implicitly has type 'any' because it does not have a type annotation and is referenced directly or indirectly in its own initializer.`,
  note: `Direct recursion such as return n * factorial(n - 1) is sometimes inferred without help. Once the recursive call is hidden inside another call, annotate. It is quicker than guessing.`,
  mistakes: [
    `Passing an object method as a callback, setTimeout(mailer.describe, 100), and expecting this to follow it. It does not, and TypeScript only warns you if the method declares a this parameter.`,
    `Writing a type predicate that returns true for some values of the type and false for others of the same type. The else branch narrows by exclusion, so the compiler then believes the value is not that type at all.`,
    `Defining an assertion function as a const arrow without a type annotation on the variable. Calls to it fail with TS2775.`,
    `Casting an object to a callable interface with as to make it compile. Object.assign builds the same thing with real checking.`
  ],
  edgeCases: [
    `Predicates can describe less than you hope. A function isPositive(n: number): n is number tells the compiler nothing and, worse, makes the else branch narrow n to never.`,
    `Assertion signatures need an explicit annotation on every name in the call path. A function declaration is fine; a const holding an unannotated arrow function is not (TS2775).`,
    `TypeScript 5.5 (course only, not usable in this site's code) infers type predicates for simple arrow functions such as (i) => i.status === "paid". I checked that on the newest compiler: the filter line in subtopic 6.2 compiles there with no predicate, and fails on 5.0.`,
    `Performance note: an inference cycle that forces any is cheap. The expensive case is the opposite: long overload lists whose error message prints every candidate. Keep the number of overloads small and your error messages short.`
  ],
  subsections: [
    {
      heading: `6.1 this parameters and noImplicitThis`,
      level: `advanced`,
      paragraphs: [
        `Inside a regular function, this depends on how the function is called, not where it is written. mailer.describe() sets this to mailer. Copying the method into a variable and calling it plainly sets this to undefined in strict mode. This is the classic "my method works until I pass it as a callback" bug, and TypeScript can catch it if you tell it what this should be.`,
        `You declare this as a fake first parameter named this. It is not part of the argument list, callers do not pass it, and the emitted JavaScript drops it. The compiler checks the call: a plain call has a receiver of type void, so a method that needs a Mailer gets TS2684. Separately, the flag noImplicitThis, part of strict, reports TS2683 for any function that uses this without saying what it is.`,
        `Arrow functions do not have their own this. They capture the one from the surrounding code, which is why arrows are the right tool for callbacks defined inside a method. Use a regular method when the object itself should provide this at call time, and bind or an arrow wrapper when you must pass it away.`
      ],
      analogy: `A mail slot labelled "post office staff only" needs a person with a staff badge standing on the inside. Pick up the slot's brass plate and carry it into the street, and it still says "staff only", but nobody with a badge is standing behind it.`,
      code: `interface Mailer {
  sender: string;
  describe(this: Mailer): string;
}

const mailer: Mailer = {
  sender: "billing@shop.test",
  describe() {
    return "mail from " + this.sender;
  },
};

console.log(mailer.describe());

const bound = mailer.describe.bind(mailer);
console.log(bound());`,
      compilerResult: `No errors. The this parameter does not appear in the emitted JavaScript, and bound has the type () => string.`,
      emittedJs: `"use strict";
const mailer = {
    sender: "billing@shop.test",
    describe() {
        return "mail from " + this.sender;
    },
};
console.log(mailer.describe());
const bound = mailer.describe.bind(mailer);
console.log(bound());`,
      output: `mail from billing@shop.test
mail from billing@shop.test`,
      wrongCode: `interface Mailer {
  sender: string;
  describe(this: Mailer): string;
}

const mailer: Mailer = {
  sender: "billing@shop.test",
  describe() {
    return "mail from " + this.sender;
  },
};

const detached = mailer.describe;
detached();`,
      compilerError: `index.ts(14,1): error TS2684: The 'this' context of type 'void' is not assignable to method's 'this' of type 'Mailer'.`,
      note: `Without the this parameter this program compiles cleanly and dies at runtime with Cannot read properties of undefined (reading 'sender').`
    },
    {
      heading: `6.2 Type predicates and assertion signatures`,
      level: `advanced`,
      paragraphs: [
        `A function that returns boolean tells the caller true or false and nothing more. A type predicate, written value is Type in the return position, tells the compiler what the answer means. When the call returns true, the argument is narrowed to Type inside the if branch; when it returns false, the type is narrowed by exclusion in the else branch. The biggest practical win is filter: pass a predicate function and the resulting array has the narrowed element type.`,
        `An assertion signature, written asserts value is Type, works from the other side. Instead of returning true or false, the function either returns normally, which proves the claim, or throws. After the call, the compiler treats the variable as narrowed for the rest of the scope. It is a good fit for validation helpers at the edge of a program, such as checking that a contact address was provided.`,
        `Neither form is verified. If isPaid returned true for open invoices, the compiler would still narrow the array to PaidInvoice and the runtime would not agree. Keep the body of every guard small enough to eyeball. Also note that on TypeScript 5.0, a plain arrow function in filter, (i) => i.status === "paid", is not treated as a predicate; the wrong-way example shows the resulting error.`
      ],
      analogy: `A security guard at a club door who checks ages. A "predicate" guard shouts "adult!" or "not adult!" for each person and everyone behind them relies on it. An "assertion" guard is the one who either waves you through or throws you out: if you are inside, you can trust you passed.`,
      code: `interface PaidInvoice { status: "paid"; receiptNo: string }
interface OpenInvoice { status: "open"; dueDate: string }
type Invoice = PaidInvoice | OpenInvoice;

function isPaid(invoice: Invoice): invoice is PaidInvoice {
  return invoice.status === "paid";
}

function assertContact(value: string | undefined): asserts value is string {
  if (!value) throw new Error("missing contact");
}

const invoices: Invoice[] = [
  { status: "paid", receiptNo: "R-11" },
  { status: "open", dueDate: "2026-12-31" },
  { status: "paid", receiptNo: "R-12" },
];
console.log(invoices.filter(isPaid).map((i) => i.receiptNo));

const contact: string | undefined = "ops@shop.test";
assertContact(contact);
console.log(contact.toUpperCase());`,
      compilerResult: `No errors. filter(isPaid) returns PaidInvoice[], and contact is a string after assertContact.`,
      output: `[ 'R-11', 'R-12' ]
OPS@SHOP.TEST`,
      wrongCode: `interface PaidInvoice { status: "paid"; receiptNo: string }
interface OpenInvoice { status: "open"; dueDate: string }
type Invoice = PaidInvoice | OpenInvoice;

const invoices: Invoice[] = [];
const paid: PaidInvoice[] = invoices.filter((i) => i.status === "paid");`,
      compilerError: `index.ts(6,7): error TS2322: Type 'Invoice[]' is not assignable to type 'PaidInvoice[]'.
  Type 'Invoice' is not assignable to type 'PaidInvoice'.
    Property 'receiptNo' is missing in type 'OpenInvoice' but required in type 'PaidInvoice'.`,
      note: `TypeScript 5.5 (course only, not usable in this site's code) would accept the wrong-way line, because it infers a predicate for that arrow. On 5.0 and 5.1 you still write one by hand.`
    },
    {
      heading: `6.3 Closures and callable objects`,
      level: `intermediate`,
      paragraphs: [
        `A closure is just a function that remembers variables from the place it was created. For typing, there is nothing special to write: the compiler already knows the types of the captured variables, so the inner function can use them freely. The only decision is how much to annotate. A short factory with a clear return type, like createDispatcher below, needs no annotations inside.`,
        `Sometimes the function you return also needs to carry data, such as a counter, a name or a cache, which is the pattern behind many libraries. In JavaScript a function is an object, so you can attach properties. In TypeScript you describe the result as an interface that has both a call signature and the properties, then build it with Object.assign, which returns the intersection of the function type and the object you pass in. No cast is needed.`,
        `You can also add properties by assignment: after function dispatch(...) {}, writing dispatch.sent = 0 is accepted for function declarations and for consts initialised with a function, and the compiler records the property. That form is fine for a quick utility, but the interface plus Object.assign makes the contract explicit and works when the function is returned from another function.`
      ],
      analogy: `A taxi driver with a trip meter in the cab. The taxi still does its job, which is driving where you say, and the meter silently records how many fares it has done. Anyone can read the meter afterwards without asking the driver to do anything special.`,
      code: `interface Dispatcher {
  (message: string): void;
  sent: number;
}

function createDispatcher(prefix: string): Dispatcher {
  const dispatcher = Object.assign(
    (message: string): void => {
      dispatcher.sent += 1;
      console.log(prefix + message);
    },
    { sent: 0 }
  );
  return dispatcher;
}

const notify = createDispatcher("[ops] ");
notify("Backup finished");
notify("Backup failed");
console.log(notify.sent);`,
      compilerResult: `No errors. Object.assign returns ((message: string) => void) & { sent: number }, which satisfies Dispatcher.`,
      output: `[ops] Backup finished
[ops] Backup failed
2`,
      wrongCode: `interface Dispatcher {
  (message: string): void;
  sent: number;
}

const plain: Dispatcher = { sent: 0 };`,
      compilerError: `index.ts(6,7): error TS2322: Type '{ sent: number; }' is not assignable to type 'Dispatcher'.
  Type '{ sent: number; }' provides no match for the signature '(message: string): void'.`,
      note: `The closure variable prefix is private to each dispatcher. Two calls to createDispatcher give two independent counters.`
    },
    {
      heading: `6.4 bind, call, apply and readonly tuples as parameter lists`,
      level: `advanced`,
      paragraphs: [
        `The methods bind, call and apply exist on every function in JavaScript, and they used to be typed so loosely that they returned any. With strictBindCallApply, part of strict since TypeScript 3.2, they are checked against the real signature. call takes the this value followed by the ordinary arguments, apply takes them as an array, and bind returns a new function with the leading arguments fixed. If you hand over a string where a number is expected, you get TS2345 as for any other call.`,
        `Bind is also TypeScript's version of partial application. In the example, addCharge.bind(null, "Setup fee") is a function that takes only the amount and the taxable flag, and the compiler works that out for you. It handles up to a handful of fixed arguments properly; beyond that, the typings fall back to a looser form, so prefer a small named wrapper when you need to fix many.`,
        `The same machinery explains why a spread needs a tuple. A readonly tuple, produced by as const, has a known length and an exact type per position, so addCharge(...row) is accepted. A plain array of mixed values has no such guarantee and fails with TS2556, as in subtopic 2.4. Parameters<typeof fn> hands you the tuple type of an existing function, which makes it the natural type for "arguments waiting to be spread".`
      ],
      analogy: `A rubber stamp pre-printed with the shop name works like bind. The invoice form still has other fields to fill in, but the first one is done for ever. A packing list that names every item in order is the tuple; a loose box of items could be anything and the packer cannot be sure what is inside.`,
      code: `function addCharge(label: string, amount: number, taxable: boolean): string {
  return label + " " + amount + (taxable ? " +tax" : "");
}

const row = ["Setup fee", 4000, true] as const;
console.log(addCharge(...row));

const setupFee = addCharge.bind(null, "Setup fee");
console.log(setupFee(4000, false));

console.log(addCharge.call(null, "Late fee", 150, true));
console.log(addCharge.apply(null, ["Rush fee", 900, false]));`,
      compilerResult: `No errors. setupFee has the type (amount: number, taxable: boolean) => string.`,
      output: `Setup fee 4000 +tax
Setup fee 4000
Late fee 150 +tax
Rush fee 900`,
      wrongCode: `function addCharge(label: string, amount: number, taxable: boolean): string {
  return label + " " + amount + (taxable ? " +tax" : "");
}

addCharge.call(null, "Late fee", "150", true);`,
      compilerError: `index.ts(5,34): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      note: `Turn strictBindCallApply off, or write a project with plain strict: false, and the same call compiles with no complaint. That is one of the quiet ways a project loses its safety net.`
    }
  ]
};

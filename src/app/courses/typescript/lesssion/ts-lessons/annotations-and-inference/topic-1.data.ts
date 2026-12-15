import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Type annotations: saying what a name may hold`,
  level: `beginner`,
  paragraphs: [
    `A type annotation is a colon followed by a type, placed straight after the thing it describes. It can follow a variable name, a function parameter, the closing parenthesis of a function signature, or a name pulled out by destructuring. The compiler treats it as a rule for that name: every value stored in it must fit the type, and every operation performed on it must make sense for that type. Nothing is checked while the program runs. The annotation exists for the compiler and for the next human who reads the code.`,
    `Inside the compiler, each declaration gets an entry in a table that maps the declaration to a type. When you write an annotation, the type you wrote goes into that table untouched. When you leave it out, the checker computes a type from the initialiser and stores that instead, which is the subject of the next topic. Later reads and writes are compared against the stored type, and a mismatch becomes a diagnostic. Two codes show up constantly: TS2322 means a value cannot go into a slot (an assignment, an initialiser, a return statement), and TS2345 means an argument cannot go into a parameter.`,
    `Because the compiler only reads annotations and never emits them, adding or removing one never changes what the finished program does. That makes annotations cheap to try. If a variable's type surprises you, write one down, see whether the errors move, and delete it again if it adds nothing.`
  ],
  diagram: `let   cupsOrdered : number = 2;
      ^           ^        ^
      name        type     initialiser (optional when a type is written)

function describeOrder(drink: string, cups: number): string { ... }
                       ^ parameter types ----------^   ^ return type`,
  analogy: `Think of the labels on a row of lockers at a swimming pool. A label that says "shoes only" does not stop anything physically; it tells everyone who walks up what belongs there, and the attendant can point at the label when someone tries to stuff a wet towel in. The annotation is the label and the compiler is the attendant.`,
  code: `const customerName: string = 'Maya';
let cupsOrdered: number = 2;
const isTakeaway: boolean = false;

cupsOrdered = 3;
console.log(customerName + ' wants ' + cupsOrdered + ' cups, takeaway: ' + isTakeaway);`,
  compilerResult: `No errors. Each of the three names has exactly the type that was written after its colon.`,
  emittedJs: `const customerName = 'Maya';
let cupsOrdered = 2;
const isTakeaway = false;
cupsOrdered = 3;
console.log(customerName + ' wants ' + cupsOrdered + ' cups, takeaway: ' + isTakeaway);`,
  output: `Maya wants 3 cups, takeaway: false`,
  wrongCode: `const customerName: string = 'Maya';
let cupsOrdered: number = 'two';
const isTakeaway: boolean = false;

console.log(customerName, cupsOrdered, isTakeaway);`,
  compilerError: `index.ts(2,5): error TS2322: Type 'string' is not assignable to type 'number'.`,
  note: `Look at the emitted JavaScript: the colons and types are gone and nothing else changed. An annotation costs zero bytes at runtime.`,
  mistakes: [
    `Believing an annotation validates data at runtime. It does not. If a value arrives from JSON or a form and you annotate it as number, the compiler trusts you and a string can still sit in that variable when the program runs.`,
    `Writing the type before the name, the way C or Java do (number cups = 2). In TypeScript the name always comes first and the type follows the colon.`,
    `Using the capitalised wrapper types String, Number and Boolean in annotations. They describe boxed objects, not the primitives you actually use. Write string, number and boolean.`
  ],
  edgeCases: [
    `A name can be annotated without an initialiser (let total: number;), but reading it before every path has assigned it triggers TS2454. The next subtopic shows that error.`,
    `Annotations are part of the language only in .ts files. If you rename a file to .js or paste the snippet into a browser console, the colon is a syntax error, which is a quick way to remember who removes them: the compiler, not the runtime.`
  ],
  subsections: [
    {
      heading: `1.1 Annotating variables, arrays and unions`,
      level: `beginner`,
      paragraphs: [
        `For a variable, the annotation sits between the name and the equals sign. A plain type such as string or number is the simplest case, but you can also write an array type (string[] means "an array in which every element is a string") or a union (string | undefined means "either a string or the value undefined"). Both forms get proper lessons of their own later; for now it is enough to read them aloud and treat them as ordinary types.`,
        `A declaration may also carry an annotation and no initialiser. That is fine, and it is the one case where you must write the type, since the compiler has no value to work from. The checker then runs a flow analysis called definite assignment: it walks every path through your code, and if any path could reach a read before an assignment, it stops you with TS2454. This is a compile-time safety net that plain JavaScript simply does not have.`
      ],
      analogy: `A coffee shop has an empty chalkboard for today's special. Writing "price: a number" at the top tells the staff what goes there, but until somebody writes the actual price you cannot read it out to a customer.`,
      wrongCode: `const toppings: string[] = ['oat milk', 'cinnamon'];
let discountPercent: number;

if (toppings.length > 1) {
  discountPercent = 10;
}
console.log(discountPercent);`,
      compilerError: `index.ts(7,13): error TS2454: Variable 'discountPercent' is used before being assigned.`,
      code: `const toppings: string[] = ['oat milk', 'cinnamon'];
let discountCode: string | undefined;
let discountPercent: number;

if (toppings.length > 1) {
  discountPercent = 10;
  discountCode = 'COMBO10';
} else {
  discountPercent = 0;
}
console.log(toppings.length, discountCode, discountPercent);`,
      compilerResult: `No errors. Both branches assign discountPercent, so the read below the if statement is safe. discountCode may legitimately still be undefined.`,
      output: `2 COMBO10 10`,
      note: `A union that includes undefined opts out of the definite assignment check on purpose: reading discountCode early is allowed because undefined is one of its legal values.`
    },
    {
      heading: `1.2 Annotating parameters and return types`,
      level: `beginner`,
      paragraphs: [
        `Parameters are annotated one by one, each with its own colon. The return type goes after the closing parenthesis of the parameter list, and for an arrow function it goes before the arrow. A function that returns nothing useful can be annotated with void. Inside the function body the parameters behave exactly like annotated variables, and at every call site the compiler matches each argument against the matching parameter type.`,
        `The return annotation does a second job that people tend to overlook. Each return statement in the body is checked against it, so a mistake in the function body is reported on the offending return line, not later on at some caller. We come back to that argument when we discuss when to annotate. For now notice the split of responsibilities: the parameter types are a promise from the caller, and the return type is a promise from the function.`
      ],
      analogy: `Ordering at a counter works the same way. The menu board says what the cashier needs from you (a drink name and a number of cups) and what you will get back (a receipt). If you hand over something that does not fit the board, the cashier stops you before the barista starts work.`,
      wrongCode: `function describeOrder(drink: string, cups: number): string {
  return cups + ' x ' + drink;
}

describeOrder('mocha', '2');`,
      compilerError: `index.ts(5,24): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `function describeOrder(drink: string, cups: number): string {
  return cups + ' x ' + drink;
}

const lineTotal = (cups: number, pricePerCup: number): number => cups * pricePerCup;

console.log(describeOrder('mocha', 2));
console.log(lineTotal(2, 3.5));`,
      compilerResult: `No errors.`,
      emittedJs: `function describeOrder(drink, cups) {
    return cups + ' x ' + drink;
}
const lineTotal = (cups, pricePerCup) => cups * pricePerCup;
console.log(describeOrder('mocha', 2));
console.log(lineTotal(2, 3.5));`,
      output: `2 x mocha
7`,
      note: `The error is reported on the argument, at the call site. TS2345 always points at the value you passed, not at the function that declared the parameter.`
    },
    {
      heading: `1.3 Annotating destructured bindings`,
      level: `beginner`,
      paragraphs: [
        `Destructuring pulls several values out of an object or array in one statement, and the annotation goes after the whole pattern, not inside it. You write the pattern, then a colon, then the type of the object being taken apart. The same rule applies to a destructured function parameter: the pattern is the parameter name, so its type follows the closing brace.`,
        `Here is the trap that catches almost everyone once. Inside a destructuring pattern a colon means "rename", exactly as in plain JavaScript. So { drink: string } does not say that drink is a string; it says "take the drink property and store it in a new variable called string". Because the new variable has no annotation, the compiler complains about an implicit any, and your real names (drink, cups) no longer exist in scope.`
      ],
      analogy: `Unpacking a delivery box: you can say what is in the whole box ("a mug and a saucer") before you take the items out, but you cannot write the description on the individual items while they are still packed inside.`,
      wrongCode: `function printLabel({ drink: string, cups: number }) {
  return cups + ' x ' + drink;
}`,
      compilerError: `index.ts(1,30): error TS7031: Binding element 'string' implicitly has an 'any' type.
index.ts(1,44): error TS7031: Binding element 'number' implicitly has an 'any' type.`,
      code: `const order = { drink: 'cortado', cups: 3, size: 'small' };

function printLabel({ drink, cups }: { drink: string; cups: number }): string {
  return cups + ' x ' + drink;
}

const { size }: { size: string } = order;

console.log(printLabel(order));
console.log(size);`,
      compilerResult: `No errors. The same wrongCode block also reports TS2304: Cannot find name 'cups' (and 'drink'), because the pattern renamed them away.`,
      output: `3 x cortado
small`,
      note: `When the pattern gets long, give the object type a name with a type alias and write ({ drink, cups }: DrinkLine). It reads much better than an inline literal type.`
    },
    {
      heading: `1.4 Annotation, assertion and satisfies side by side`,
      level: `intermediate`,
      paragraphs: [
        `Three different pieces of syntax can end up attached to the same object, and they mean three different things. An annotation (const order: Order = ...) declares the variable's type and makes the compiler check the initialiser against it. An assertion (value as Order) tells the compiler to treat the expression as that type, even when it could not prove it. A satisfies clause (value satisfies Order, TypeScript 4.9) checks the expression against the type without changing the type the expression already has.`,
        `Assertions are the dangerous one. They are allowed whenever the two types sufficiently overlap, so you can assert an object that is missing required fields and the compiler stays silent. The program then runs with a type that is a lie. The error TS2352 only fires when the types are completely unrelated, such as a string asserted to be a number. We look at assertions in detail in the last topic and at satisfies in topic 4; this is only the first meeting.`
      ],
      analogy: `Suppose a parcel is labelled "books". An annotation is the warehouse rule that says this shelf only accepts books, and the clerk checks every parcel. An assertion is you telling the clerk "trust me, that is books" without opening it. A satisfies clause is the clerk opening the box, confirming books, and then still writing the exact contents on the shelf tag.`,
      wrongCode: `const rating = 'five' as number;
console.log(rating);`,
      compilerError: `index.ts(1,16): error TS2352: Conversion of type 'string' to type 'number' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.`,
      code: `type Order = { drink: string; cups: number };

const annotated: Order = { drink: 'latte', cups: 2 };
const asserted = { drink: 'latte' } as Order;
const checked = { drink: 'latte', cups: 2 } satisfies Order;

console.log(annotated.cups, asserted.cups, checked.cups);`,
      compilerResult: `No errors, and that is the warning: asserted claims to have cups: number although the object literal never supplied one.`,
      emittedJs: `const annotated = { drink: 'latte', cups: 2 };
const asserted = { drink: 'latte' };
const checked = { drink: 'latte', cups: 2 };
console.log(annotated.cups, asserted.cups, checked.cups);`,
      output: `2 undefined 2`,
      note: `All three forms vanish in the emitted JavaScript. Only the compiler's opinion differs, which is why asserted.cups prints undefined while the type says number.`
    }
  ]
};

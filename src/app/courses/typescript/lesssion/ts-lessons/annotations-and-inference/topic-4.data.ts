import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Widening, narrowing and literal types`,
  level: `intermediate`,
  paragraphs: [
    `Every value has a very precise type before any variable gets involved. The text 'small' is of the literal type "small", the number 5 is of the literal type 5, and true is of type true. The question for the compiler is how much of that precision to keep when the value is stored somewhere. Storing it in a const keeps the literal, because the binding can never change. Storing it in a let, in an object property or in an array element widens it to the general type (string, number, boolean), because those locations are expected to be overwritten. This is why the very same text can produce a literal type in one declaration and string in the next.`,
    `Narrowing is the opposite movement. A name can be declared with a wide type, such as number | string, and the checker follows your code to find the places where it knows more. After an assignment of a string, a typeof check, an equality test or a truthiness test, the name has a narrower type inside the branch that the test guards. The declared type still decides what you may assign in the future, while the narrowed type decides what you may do with the value right now. Keeping those two apart is the key to reading many confusing errors.`,
    `Under the hood both are products of control-flow analysis. The compiler turns each function into a graph of statements, and the type of a name at any point is computed by walking backwards through the graph and combining what each path established. That is also why the results are local: narrowing from a check on one line disappears when the path reaches a place where the compiler can no longer prove the variable is untouched, such as a callback that could run later.`
  ],
  analogy: `A coin on the counter is exactly "a 50 cent coin" until you drop it into the shared tip jar, where it becomes "some money". Meanwhile the till, which accepts all kinds of money, can tell you what a particular coin is the moment you pick it up and look at it.`,
  wrongCode: `type CupSize = 'small' | 'large';

function cupPrice(size: CupSize): number {
  return size === 'small' ? 3 : 4.5;
}

let pickedSize = 'small';
console.log(cupPrice(pickedSize));`,
  compilerError: `index.ts(8,22): error TS2345: Argument of type 'string' is not assignable to parameter of type 'CupSize'.`,
  code: `type CupSize = 'small' | 'large';

function cupPrice(size: CupSize): number {
  return size === 'small' ? 3 : 4.5;
}

const fixedSize = 'small';
let chosenSize: CupSize = 'large';

console.log(cupPrice(fixedSize), cupPrice(chosenSize));`,
  compilerResult: `No errors. fixedSize keeps the literal type "small"; chosenSize is declared CupSize and narrowed to "large" by its initialiser.`,
  output: `3 4.5`,
  note: `If a let must hold one of a few specific strings, annotate it with the union. Inference alone will give you string, and string does not fit a union parameter.`,
  mistakes: [
    `Expecting let pickedSize = 'small' to be typed "small". Only a const keeps the literal; the let widens it to string.`,
    `Sprinkling as const over everything. It makes every property readonly, which then breaks functions that want to modify or accept mutable arrays.`,
    `Assuming a narrowed type survives into a callback. If the variable might be reassigned before the callback runs, the compiler goes back to the declared type.`
  ],
  edgeCases: [
    `Widening affects object properties too. const options = { size: 'small' } gives size the type string, not "small", so passing options.size to a CupSize parameter fails even though the variable is a const.`,
    `TypeScript 5.4 (course only, not usable in this site's code) keeps narrowing inside closures created after the last assignment to a let or parameter. On 5.0 the same code falls back to the declared type.`
  ],
  subsections: [
    {
      heading: `4.1 const versus let, fresh literals and widening copies`,
      level: `intermediate`,
      paragraphs: [
        `When you write a literal in source, the compiler gives it what is called a fresh, or widening, literal type. A fresh literal is allowed to widen when it lands in a mutable location. A const declaration stores it without widening, so const rushFee = 5 has type 5. The interesting part comes one step later: if you copy that constant into a let, the let still sees the widening version, so let copiedFee = rushFee is number, not 5.`,
        `You can switch the widening off by writing the literal type yourself. After const exactFee: 5 = 5, the type 5 came from an annotation, so it is no longer fresh, and any let that copies it keeps the narrow type. That is a niche trick, but it explains a puzzling pair of results: two declarations that look the same infer differently depending on whether a literal type was written by hand or came from an expression.`
      ],
      analogy: `A name tag printed at an event is stuck to your jacket for the day (the const). If you hand your details to the registration desk, they write you down on a general guest list, which says "visitor" rather than your exact name tag (the let).`,
      wrongCode: `const rushFee = 5;
let copiedFee = rushFee;
copiedFee = 9;
const exact: 5 = copiedFee;`,
      compilerError: `index.ts(4,7): error TS2322: Type 'number' is not assignable to type '5'.`,
      code: `const rushFee = 5;
let copiedFee = rushFee;
copiedFee = 9;

const exactFee: 5 = 5;
let keptLiteral = exactFee;

console.log(rushFee, copiedFee, keptLiteral);`,
      compilerResult: `No errors. rushFee is 5, copiedFee is number, and keptLiteral stays at the literal type 5: writing keptLiteral = 6 here fails with TS2322: Type '6' is not assignable to type '5'.`,
      output: `5 9 5`,
      note: `Fresh versus non-fresh literals matter rarely, but when a let refuses to be reassigned with a perfectly good number, this is the first thing to check.`
    },
    {
      heading: `4.2 Object properties, as const and readonly results`,
      level: `intermediate`,
      paragraphs: [
        `A const object is a fixed variable pointing at a changeable object, so the properties inside are widened: { north: 4 } has north: number. If you want the opposite, a frozen, fully literal description of the value, add as const after it. The assertion tells the compiler to use the most precise type for everything inside: literals stay literals, object properties become readonly and arrays become readonly tuples.`,
        `A very practical use of as const is to keep one source of truth for a list of allowed values. Define the list once with as const, then derive the union type from it with typeof and an indexed access. The type and the runtime list can then never drift apart. The cost is that everything is readonly, so a function that needs a mutable array will refuse it, and you will need to accept a readonly parameter instead.`
      ],
      analogy: `Printing a laminated price card for the counter. You can look at it and read from it all day, but nobody can scribble a new price on it, and the shop can build the list of drinks it offers directly from what is printed there.`,
      wrongCode: `const feeRates = { north: 4, south: 6 } as const;
feeRates.north = 5;`,
      compilerError: `index.ts(2,10): error TS2540: Cannot assign to 'north' because it is a read-only property.`,
      code: `const feeRates = { north: 4, south: 6 } as const;
const zones = ['north', 'south'] as const;
type ZoneName = (typeof zones)[number];

function rateFor(zone: ZoneName): number {
  return feeRates[zone];
}

console.log(rateFor('south'), zones.length);`,
      compilerResult: `No errors. ZoneName is "north" | "south", derived from the array, and the wrong version fails because as const made every property readonly.`,
      emittedJs: `const feeRates = { north: 4, south: 6 };
const zones = ['north', 'south'];
function rateFor(zone) {
    return feeRates[zone];
}
console.log(rateFor('south'), zones.length);`,
      output: `6 2`,
      note: `as const has no runtime effect. The object is not frozen; only the compiler refuses to let you write to it. Use Object.freeze if you need runtime protection.`
    },
    {
      heading: `4.3 Declared type versus narrowed type, null and typeof checks`,
      level: `intermediate`,
      paragraphs: [
        `Assignment narrows. If you declare let tip: number | string = '15%', the declared type is the union, but right after the initialiser the checker knows the value is a string, so tip.toUpperCase() compiles. Assign a number on the next line and the narrowed type flips to number. The declared type is still the union and it is what limits what you may assign later. Narrowing by checks works the same way, through typeof, ===, truthiness, in and instanceof, and the narrowed type holds only inside the branch the check guards.`,
        `Starting a variable at null is a special case. Under strictNullChecks and noImplicitAny, let selectedCoupon = null does not give you the type null forever. It gets the evolving type described in the previous topic, and the assignment of a string turns it into string at the points that follow. Without noImplicitAny the type is fixed as plain null and the string assignment fails with TS2322. If the variable is captured by a closure, you have the TS7034 situation again, so a union annotation (string | null) is the dependable way to write it.`
      ],
      analogy: `A parcel is declared "fragile or heavy" when it is booked. Once the courier has weighed it and seen it is heavy, they handle it as heavy for the rest of that leg, but the booking form still says "fragile or heavy" if you need to rebook.`,
      wrongCode: `function formatTip(value: number | string): string {
  return value.toFixed(2);
}`,
      compilerError: `index.ts(2,16): error TS2339: Property 'toFixed' does not exist on type 'string | number'.
  Property 'toFixed' does not exist on type 'string'.`,
      code: `let tip: number | string = '15%';
console.log(tip.toUpperCase());
tip = 4;
console.log(tip.toFixed(1));

function formatTip(value: number | string): string {
  if (typeof value === 'number') return value.toFixed(2);
  return value.trim();
}

let selectedCoupon = null;
selectedCoupon = 'SPRING5';
console.log(formatTip(4.5), formatTip(' 10% '), selectedCoupon.length);`,
      compilerResult: `No errors. After the typeof check the type is number inside the if and string after it; selectedCoupon is string by the time length is read.`,
      output: `15%
4.0
4.50 10% 7`,
      note: `Narrowing by assignment only works on declared union types. A variable declared as plain string stays string; assigning 'north' to it does not turn it into "north".`
    },
    {
      heading: `4.4 satisfies versus annotation versus as const`,
      level: `advanced`,
      paragraphs: [
        `The three tools answer different questions. An annotation says "this variable is exactly this type", and it throws away the more precise type of the initialiser. A satisfies clause (TypeScript 4.9) says "check that this expression is compatible with that type, but keep the type the expression already has". An as const assertion says "make this value as precise as it can be", and it does not check it against anything. Choosing between them is a matter of whether you want checking, precision, or both.`,
        `A configuration table is the classic case. If you annotate it with a wide record type, every entry becomes the union of all allowed value shapes, and calling number methods on one of them fails. If you use satisfies, a typo in a key or a value of the wrong shape is still caught, and each entry keeps its own type, so entries that hold a number are numbers and entries that hold a pair are tuples. The satisfies clause even gives the literal the contextual type it needs, which is why [8, 12] ends up as a tuple instead of number[].`
      ],
      analogy: `A tax inspector who checks that a company's accounts follow the required format (satisfies) is not the same as an accountant who files them under a general "company records" heading (annotation). The inspector's check leaves your detailed account books exactly as they were.`,
      wrongCode: `type FeeTable = Record<'north' | 'south' | 'harbour', number | [number, number]>;

const annotated: FeeTable = { north: 4, south: 6, harbour: [8, 12] };
console.log(annotated.north.toFixed(1));`,
      compilerError: `index.ts(4,29): error TS2339: Property 'toFixed' does not exist on type 'number | [number, number]'.
  Property 'toFixed' does not exist on type '[number, number]'.`,
      code: `type FeeTable = Record<'north' | 'south' | 'harbour', number | [number, number]>;

const checked = { north: 4, south: 6, harbour: [8, 12] } satisfies FeeTable;

console.log(checked.north.toFixed(1), checked.harbour[1], Object.keys(checked).length);`,
      compilerResult: `No errors. checked.north is number and checked.harbour is [number, number]. A misspelt key such as nroth would still be reported as an error against FeeTable.`,
      emittedJs: `const checked = { north: 4, south: 6, harbour: [8, 12] };
console.log(checked.north.toFixed(1), checked.harbour[1], Object.keys(checked).length);`,
      output: `4.0 12 3`,
      note: `satisfies needs TypeScript 4.9, which is why Angular 16's minimum compiler version (4.9.3) is enough to use it in this site's own code.`
    }
  ]
};

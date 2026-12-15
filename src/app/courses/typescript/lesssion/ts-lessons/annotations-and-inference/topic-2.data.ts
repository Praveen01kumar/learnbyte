import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Type inference: what the compiler works out by itself`,
  level: `beginner`,
  paragraphs: [
    `Type inference is the checker choosing a type for you because you did not write one. It happens in more places than most beginners expect: every const and let that has an initialiser, every parameter with a default value, the return type of every function, each element of an array literal and each property of an object literal. The direction of travel is from the value to the name. The compiler looks at the right-hand side of the equals sign, works out its type, and stores that type as the type of the variable on the left.`,
    `The mechanism has two small steps. First the expression gets its most precise type, which for a literal is the literal itself: the text 'flat white' has the type "flat white" and the number 3.5 has the type 3.5. Then the compiler decides whether to keep that precision or widen it to the general type. A const keeps it, because the binding can never change. A let widens it to string or number, because later assignments will want to put other strings and numbers there. Composite values are handled piece by piece, and the pieces are joined back together: an array literal becomes an array whose element type is the union of its elements.`,
    `Inference is not guessing, and it is not "loose" typing. An inferred type is exactly as strict as one you wrote by hand. After let cupsInCart = 2 the variable is a number for the rest of its life, and assigning a string to it fails with the same TS2322 you would get from an annotation. People who come from dynamic languages sometimes assume inferred means flexible. It means the opposite: the strictness is the same, you just did not have to type it out.`
  ],
  analogy: `A new colleague who sees you put a set of knives in a drawer labelled by shape will quickly work out that the drawer is for cutlery without anyone writing "cutlery only" on it. Nobody gave a rule, but the contents made the rule obvious, and putting a frying pan in there would still look wrong to everyone.`,
  wrongCode: `const prices = [3.5, 4.25, 3.75];
prices.push('free');
console.log(prices);`,
  compilerError: `index.ts(2,13): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
  code: `const drinkName = 'flat white';
let cupsInCart = 2;
const prices = [3.5, 4.25, 3.75];
const total = prices.reduce((sum, price) => sum + price, 0);

console.log(drinkName, cupsInCart, total);`,
  compilerResult: `No errors. Inferred types: drinkName is "flat white", cupsInCart is number, prices is number[], total is number. Not one annotation was written.`,
  output: `flat white 2 11.5`,
  note: `The error in the wrong version appears on the push call, because the array type number[] was inferred from the three numbers. You never wrote that type, but you are held to it.`,
  mistakes: [
    `Reading "inferred" as "any". An inferred type is a real, fixed type. If you want a variable to hold several kinds of value, you must say so with a union annotation.`,
    `Expecting let cupsInCart = 2 to accept the string 'two' later. The inferred type is number and the assignment fails with TS2322.`,
    `Writing the type out again next to an obvious initialiser (const total: number = 5 * 2), which only adds noise.`
  ],
  edgeCases: [
    `Inference is local and runs once, from the initialiser. A later line such as cupsInCart = 'two' never changes what the checker decided at the declaration; it only gets compared with it.`,
    `A mutable array literal infers an array, not a tuple. const pair = [1, 2] is number[], so pair[5] is typed number even though it does not exist. Tuples need an annotation or as const.`
  ],
  subsections: [
    {
      heading: `2.1 Inference from initialisers and default parameters`,
      level: `beginner`,
      paragraphs: [
        `The simplest rule first: when a variable has an initialiser and no annotation, its type comes from the initialiser. Parameters follow a similar rule, though only when they have a default value. Write tipRate = 0.15 in a parameter list and the compiler infers number for the parameter, then treats it as optional for callers, because leaving it out simply triggers the default.`,
        `Notice the contrast with a parameter that has no default. There is nothing to infer from, so the compiler has no choice but to use any, and under the strict flag that is an error (TS7006), which we cover when we talk about noImplicitAny. A default value is therefore an inexpensive way to give a parameter both a type and an optional behaviour in one go.`
      ],
      analogy: `A restaurant menu that lists "tip: 15% unless you say otherwise" tells you both that tipping is a percentage and that you may skip mentioning it. Your answer, when you give one, still has to be a percentage rather than a poem.`,
      wrongCode: `function addTip(subtotal: number, tipRate = 0.15) {
  return subtotal + subtotal * tipRate;
}

console.log(addTip(20, '10%'));`,
      compilerError: `index.ts(5,24): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `function addTip(subtotal: number, tipRate = 0.15) {
  return subtotal + subtotal * tipRate;
}

const quick = addTip(20);
const generous = addTip(20, 0.25);
console.log(quick, generous);`,
      compilerResult: `No errors. tipRate is inferred as number and callers may omit it. addTip returns number.`,
      output: `23 25`,
      note: `A caller can also pass undefined explicitly and get the default. Inside the function the parameter is number; from outside it is typed number | undefined.`
    },
    {
      heading: `2.2 Seeing what was inferred: hover, probes and declaration files`,
      level: `beginner`,
      paragraphs: [
        `You do not have to take inferred types on faith. In an editor, hovering a name shows the type the checker stored for it, and the same information is what the language server uses for autocomplete. Outside an editor there are two reliable tricks. The first is a deliberate probe: assign the value to a variable of type never, and the error message names the type, since nothing is assignable to never.`,
        `The second trick is declaration emit. Run tsc with the declaration flag and it writes a .d.ts file that spells out the type of every exported name, including the ones you never annotated. This is how library authors check what their public API looks like, and it is a good way to learn: write some code, emit the declarations, and read what the compiler decided. Only exported names appear in the output, which is why the snippet below exports what it wants to inspect.`
      ],
      analogy: `You can find out what a stranger's lunchbox holds by asking them (that is hovering), by shaking it and hearing a clatter of forks (the probe), or by reading the packing list the caterer filed (the declaration file). The packing list is the most reliable because it was written from the contents.`,
      wrongCode: `const surcharge = 2.5 + 1;
const probe: never = surcharge;
console.log(probe);`,
      compilerError: `index.ts(2,7): error TS2322: Type 'number' is not assignable to type 'never'.`,
      code: `export const deliveryZone = 'harbour';
export let surcharge = 2.5;
export const zoneFees = { harbour: 6, hills: 9 };

export function summarise(trips: number, feePerTrip: number) {
  return { trips, total: trips * feePerTrip };
}

console.log(deliveryZone, surcharge, zoneFees.hills, summarise(3, 6).total);`,
      compilerResult: `No errors. Compile it with the declaration flag to see every inferred type written out.`,
      shell: `npx tsc --declaration --emitDeclarationOnly --outDir types index.ts
cat types/index.d.ts`,
      diagram: `export declare const deliveryZone = "harbour";
export declare let surcharge: number;
export declare const zoneFees: {
    harbour: number;
    hills: number;
};
export declare function summarise(trips: number, feePerTrip: number): {
    trips: number;
    total: number;
};`,
      output: `harbour 2.5 9 18`,
      note: `The probe error is not a mistake in your program, it is a measuring tool. Delete the line once you have read the type out of the message.`
    },
    {
      heading: `2.3 Inferred return types, unions of returns and recursion`,
      level: `intermediate`,
      paragraphs: [
        `A function that has no return annotation gets one inferred from its body. The compiler collects the type of every return expression and joins them into a union. If one branch returns a string and another returns a number, the function's return type is a union of both, and callers will have to narrow it before using either half. This is helpful when you intend it and a nasty surprise when one rarely-taken branch returns the wrong thing, because the function still compiles.`,
        `Several literal returns are kept as literals when there is more than one of them, which is why a function returning 'courier' or 'post' is typed as a union of those two strings instead of plain string. A single literal return is widened. Recursion needs special care. To work out the return type the compiler must type-check the return expression, but that expression calls the very function whose return type is being worked out. When the loop cannot be broken the checker gives up, falls back to any, and under noImplicitAny reports TS7023.`
      ],
      analogy: `Asking "what will this kitchen send out?" by watching the pass. If the chef sometimes plates a soup and sometimes a sandwich, the honest answer is "soup or sandwich". And if the dish depends on the dish itself ("whatever I make, plus one more of it") you cannot say anything until the chef names a first dish.`,
      wrongCode: `function feeForKm(km: number) {
  return km <= 0 ? 0 : feeForKm(km - 1) + 0.5;
}
console.log(feeForKm(4));`,
      compilerError: `index.ts(1,10): error TS7023: 'feeForKm' implicitly has return type 'any' because it does not have a return type annotation and is referenced directly or indirectly in one of its return expressions.`,
      code: `function parcelFee(weightKg: number) {
  if (weightKg > 20) return 'ask for a quote';
  return weightKg * 0.4;
}

function feeForKm(km: number): number {
  return km <= 0 ? 0 : feeForKm(km - 1) + 0.5;
}

console.log(parcelFee(30), parcelFee(10), feeForKm(4));`,
      compilerResult: `No errors. parcelFee is inferred to return number | "ask for a quote"; the recursive feeForKm needed its return annotation.`,
      output: `ask for a quote 4 2`,
      note: `For recursive functions the return annotation is mandatory in practice. Add it the moment a function calls itself, directly or through another function.`
    },
    {
      heading: `2.4 Arrays, object literals and the best common type`,
      level: `intermediate`,
      paragraphs: [
        `For an array literal the checker looks at every element and builds one element type that covers all of them. Older compilers searched for a single "best common type" among the elements and failed when none of them was a supertype of the rest. Modern TypeScript simply takes the union of the element types, with redundant members removed. A mix of numbers and strings gives (string | number)[], and a null among numbers gives (number | null)[].`,
        `Object literals work property by property. Each property gets the widened type of its value, so { sku: 'mug-01', qty: 2 } is typed { sku: string; qty: number; }. The object's shape is fixed at that moment: you can change values but you cannot add properties afterwards, which is the mistake in the wrong example below. If you know a property will appear later, include it in the literal with a starting value, or annotate the variable with a type that lists it as optional.`
      ],
      analogy: `A shopping bag with apples, oranges and a bottle of juice is a "bag of groceries". You describe it as the combination of what it holds, not as one type of thing. And the bag has a fixed set of pockets; if a pocket was never sewn in, you cannot slip anything into it afterwards.`,
      wrongCode: `const cartLine = { sku: 'mug-01', qty: 2 };
cartLine.price = 9;
console.log(cartLine);`,
      compilerError: `index.ts(2,10): error TS2339: Property 'price' does not exist on type '{ sku: string; qty: number; }'.`,
      code: `const cartLine = { sku: 'mug-01', qty: 2, price: 9 };
cartLine.price = 12;

const priceTags = [4.5, 'free', 6];
const slots = [1, null, 3];

console.log(cartLine.qty * cartLine.price, priceTags.length, slots.indexOf(null));`,
      compilerResult: `No errors. cartLine is { sku: string; qty: number; price: number; }, priceTags is (string | number)[] and slots is (number | null)[].`,
      output: `24 3 1`,
      note: `When an array holds two kinds of thing in fixed positions, you want a tuple, not a union array. The lesson on arrays and tuples shows how to ask for one.`
    }
  ]
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Tuples: a fixed length and a type for every position`,
  level: `intermediate`,
  paragraphs: [
    `A tuple is an array type where the compiler knows how many items there are and what type sits at each position. [number, number, number] is a list of exactly three numbers. [string, number] is a string followed by a number, in that order. Use one when the position carries the meaning, the way red, green and blue always come in that order in a colour.`,
    `Here is the part many beginners miss: a tuple does not exist at runtime. The checker has a separate internal type for it (a tuple type is a special form of the Array interface with fixed element slots), but the emitted JavaScript is an ordinary array literal. No length guard is generated, no frozen object is created. Everything you get from a tuple type is a compile-time check, and every loophole in this topic comes from that fact.`,
    `The syntax is a pair of square brackets holding types, separated by commas. On top of that you can label the elements, mark some as optional with ?, add a rest element with ..., and put readonly in front. We will go through each. First the basic idea and the main thing that surprises people: an array literal is not a tuple unless the compiler is told to treat it as one.`
  ],
  analogy: `A paper form with three boxes in a fixed order: red, green, blue. Nobody has to write a label next to each value, because the position tells you which is which. Hand in two boxes, or four, and the clerk sends the form back. An array is the opposite, a blank page where you can list as many colours as you like.`,
  wrongCode: `const orange: [number, number, number] = [255, 128];`,
  compilerError: `index.ts(1,7): error TS2322: Type '[number, number]' is not assignable to type '[number, number, number]'.
  Source has 2 element(s) but target requires 3.`,
  code: `const orange: [number, number, number] = [255, 128, 0];
const [red, green, blue] = orange;
console.log("rgb(" + red + ", " + green + ", " + blue + ")");
console.log(orange.length, Array.isArray(orange));`,
  compilerResult: `No errors. red, green and blue are each typed number, and orange.length is the literal type 3.`,
  emittedJs: `const orange = [255, 128, 0];
const [red, green, blue] = orange;
console.log("rgb(" + red + ", " + green + ", " + blue + ")");
console.log(orange.length, Array.isArray(orange));`,
  output: `rgb(255, 128, 0)
3 true`,
  note: `The emitted JavaScript contains no trace of the tuple type. Array.isArray(orange) is true because it is an array; there is nothing else for it to be.`,
  mistakes: [
    `Expecting an array literal to infer as a tuple. const pair = ["Asha", 90] is (string | number)[] until a context or as const says otherwise.`,
    `Using a tuple where an object would be clearer. [string, number, number, boolean] tells the reader nothing at the call site; an object with named fields does.`,
    `Trusting the length guarantee after calling push. The type system allows push on a mutable tuple, so the length can silently grow.`
  ],
  edgeCases: [
    `The array methods on a tuple return plain arrays. [255, 128, 0].map(c => c / 255) gives number[], not a three-element tuple, because the type of map has no idea that the output keeps the same length.`,
    `A tuple with optional elements has a union type for its length: [string, number?] has length 1 | 2. In TypeScript 5.0 an if on tuple.length does not narrow the element types, so reading tuple[1] afterwards is still string | undefined.`,
    `A mutable tuple keeps every Array method, push and splice included. If the length guarantee matters to you, make the tuple readonly.`
  ],
  subsections: [
    {
      heading: `4.1 Tuple or array: what an array literal infers`,
      level: `intermediate`,
      paragraphs: [
        `When you write ["Asha", 90] with no help, the compiler infers (string | number)[]. That is a safe default: most array literals are lists, not tuples. The inference only produces a tuple when the surrounding context asks for one. A declared type annotation, a function parameter of tuple type, or an as const assertion all count as context.`,
        `The distinction becomes painful when you build a value in one place and pass it somewhere else. The variable has already been inferred as an array by the time it reaches the function that wants a tuple, and the compiler complains that the array might have fewer items. The cure is to annotate the variable or to write the literal directly in the call, where the parameter type provides the context.`,
        `as const turns the literal into a readonly tuple of literal types: ["Asha", 90] as const has the type readonly ["Asha", 90]. That is precise, but it is also readonly, so passing it to a parameter of type [string, number] fails, and you need a readonly tuple type on the parameter, or an explicit annotation.`
      ],
      analogy: `Two people each write down "Asha, 90". One writes it in a spiral notebook, where nothing says how many entries are allowed. The other writes it into a form with two labelled boxes. The words are identical, but only the form has rules, and the rules come from the paper, not from the words.`,
      wrongCode: `const pair = ["Asha", 90];

function describeEntry(entry: [string, number]): string {
  return entry[0] + " scored " + entry[1];
}
describeEntry(pair);`,
      compilerError: `index.ts(6,15): error TS2345: Argument of type '(string | number)[]' is not assignable to parameter of type '[string, number]'.
  Target requires 2 element(s) but source may have fewer.`,
      code: `const pair = ["Asha", 90];
const fixed: [string, number] = ["Asha", 90];
const frozen = ["Asha", 90] as const;

function describeEntry(entry: [string, number]): string {
  return entry[0] + " scored " + entry[1];
}
console.log(describeEntry(fixed));
console.log(describeEntry(["Bilal", 84]));
console.log(frozen.length, pair.length);`,
      compilerResult: `No errors. pair is (string | number)[], fixed is [string, number], frozen is readonly ["Asha", 90].`,
      output: `Asha scored 90
Bilal scored 84
2 2`,
      note: `When a function should accept a tuple it does not modify, type the parameter as readonly [string, number]. Then both plain tuples and as const values go through.`
    },
    {
      heading: `4.2 Labelled, optional and rest elements`,
      level: `intermediate`,
      paragraphs: [
        `You can give each position a name: [student: string, marks: number]. The labels are documentation only. They do not change which values are accepted, they never appear at runtime, and they cost nothing. What they do is show up in editor tooltips and error messages, which makes a tuple much easier to read. If you label one element you must label all of them; mixing labelled and unlabelled members is error TS5084.`,
        `An optional element ends in a question mark: [name: string, phone?: string]. Its type is string | undefined, and the tuple may be one or two items long. Optional elements have to come after the required ones, since otherwise the position of each item would be ambiguous. Putting a required element after an optional one gives TS1257.`,
        `A rest element, written ...marks: number[], soaks up any number of trailing items of one type. [student: string, ...marks: number[]] is a name followed by zero or more numbers. This is the type that the compiler infers for rest parameters, and it is how a function like sum(...scores) can be described as a tuple. A rest element can also sit in the middle, as in [string, ...number[], boolean], so long as there is just one.`
      ],
      analogy: `A sign-in sheet at a gym: a name column that must be filled, a phone column that can stay blank, and a final area where any number of class tickets can be stuck on. The labels on the columns do not change what the gym staff accept, they just tell the next person what each space is for.`,
      wrongCode: `type Contact = [phone?: string, name: string];`,
      compilerError: `index.ts(1,33): error TS1257: A required element cannot follow an optional element.`,
      code: `type Marksheet = [student: string, ...marks: number[]];
type Contact = [name: string, phone?: string];

const sheet: Marksheet = ["Asha", 72, 88, 91];
const solo: Marksheet = ["Bilal"];
const withPhone: Contact = ["Chen", "555-0101"];
const withoutPhone: Contact = ["Dev"];

const [studentName, ...scores] = sheet;
console.log(studentName, scores, solo.length);
console.log(withPhone.length, withoutPhone.length, withoutPhone[1]);`,
      compilerResult: `No errors. scores is number[], withoutPhone[1] is string | undefined, and withPhone.length is 1 | 2.`,
      output: `Asha [ 72, 88, 91 ] 1
2 1 undefined`,
      note: `With exactOptionalPropertyTypes turned on, writing undefined into an optional tuple element is an error (TS2322, "Type at position 1 in source is not compatible with type at position 1 in target"). Leave the item out, or add | undefined to the element type.`
    },
    {
      heading: `4.3 Length as a literal type, readonly tuples and the push loophole`,
      level: `intermediate`,
      paragraphs: [
        `Because the length is fixed, the checker types it as a literal. For [number, number, number] the expression tuple.length has the type 3, not number. You can use that in a type position, which is handy for assertions, and for reading an index past the end: asking for tuple[3] is an error, TS2493, since no element exists there.`,
        `The loophole is push. The tuple type is a special case of Array, and push is still on it. The checker does not remove it, so tuple.push(40) compiles, the array really grows to four items at runtime, and tuple.length is still typed 3. Nothing in the type system tracks the change. In practice this is rare, but it is a surprise if you thought the tuple was a locked box.`,
        `A readonly tuple is the fix: readonly [number, number, number]. It removes push, pop, splice and index assignment from the type, and since the compiler also forbids assigning a readonly tuple to a mutable one, the guarantee follows the value around. Use it for constants, for function parameters you only read, and for anything you return from a function that should not be modified by the caller.`
      ],
      analogy: `A tray with three compartments for three coins is a tuple. Nothing physically stops someone from stacking a fourth coin on top of the third, and the label on the tray still says "three coins". A tray with a glass lid is a readonly tuple: you can still see what is in it, but you cannot add to it.`,
      wrongCode: `const frozen: readonly [number, number, number] = [255, 128, 0];
frozen.push(64);`,
      compilerError: `index.ts(2,8): error TS2339: Property 'push' does not exist on type 'readonly [number, number, number]'.`,
      code: `const loose: [number, number, number] = [10, 20, 30];
const sealed: readonly [number, number, number] = [10, 20, 30];

const sizeBefore: 3 = loose.length;
loose.push(40);
console.log(sizeBefore, loose.length, loose);
console.log(sealed.length, sealed[2]);`,
      compilerResult: `No errors. loose.push(40) is accepted by the compiler, even though it breaks the three-item promise at runtime.`,
      output: `3 4 [ 10, 20, 30, 40 ]
3 30`,
      note: `Reading an index that is out of range on a tuple is a compile error (TS2493), unlike on an array, where it silently gives undefined. This is one of the real advantages of tuples for small, known shapes.`
    },
    {
      heading: `4.4 Destructuring tuples and what the compiler emits`,
      level: `intermediate`,
      paragraphs: [
        `Destructuring is the natural way to take a tuple apart, because the position-to-name mapping is exactly what a tuple is for. The names you pick on the left are yours, so [red, green, blue] and [r, g, b] are both fine. The compiler checks that the pattern does not ask for more elements than the tuple has, and the error for asking too much is the same TS2493 you meet when indexing out of range.`,
        `You can also destructure in a function's parameter list, which gives each position a name inside the function body without a separate line. Combined with a return type that is a tuple, it makes small helpers read well: swapRedBlue takes an Rgb and gives one back, and the compiler checks the order of the returned items.`,
        `If you want to see that a tuple is just an array, compile for an older target. With target ES5, a destructuring pattern turns into plain index reads, such as teal[0], teal[1] and teal[2]. There is no helper function and no wrapper object. The listing below shows exactly what comes out.`
      ],
      analogy: `Unpacking a pencil case: first the pencil, then the eraser, then the ruler. You do not need labels on them because you know the order they were packed in. Asking for a fourth item from a three-item case gets you an empty hand, and the compiler warns you before you reach in.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES5",
    "module": "commonjs",
    "strict": true
  }
}`,
      wrongCode: `const orange: [number, number, number] = [255, 128, 0];
const [red, green, blue, alpha] = orange;`,
      compilerError: `index.ts(2,26): error TS2493: Tuple type '[number, number, number]' of length '3' has no element at index '3'.`,
      code: `type Rgb = [number, number, number];
const teal: Rgb = [0, 128, 128];
const [red, green, blue] = teal;

function swapRedBlue([r, g, b]: Rgb): Rgb {
  return [b, g, r];
}
console.log(red, green, blue);
console.log(swapRedBlue(teal), teal);`,
      compilerResult: `No errors, with target ES5 and strict.`,
      emittedJs: `var teal = [0, 128, 128];
var red = teal[0], green = teal[1], blue = teal[2];
function swapRedBlue(_a) {
    var r = _a[0], g = _a[1], b = _a[2];
    return [b, g, r];
}
console.log(red, green, blue);
console.log(swapRedBlue(teal), teal);`,
      output: `0 128 128
[ 128, 128, 0 ] [ 0, 128, 128 ]`,
      note: `The swapped result is a brand new array. The original teal is unchanged, as the second printed value shows.`
    }
  ]
};

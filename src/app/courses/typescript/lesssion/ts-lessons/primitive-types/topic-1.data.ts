import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. string and boolean: text, truth values and the wrapper-object trap`,
  level: `beginner`,
  paragraphs: [
    `A string holds text and a boolean holds true or false. In TypeScript you write the types as string and boolean, always in lowercase, and the checker uses them to stop nonsense such as multiplying a name by two or passing a yes/no flag to a function that wants a sentence. They are the two types you meet first because almost every rules checker is the same shape: text goes in, a verdict comes out.`,
    `Under the hood nothing about these types exists at runtime. The compiler reads the annotation, checks every use of the variable against the methods listed for string in its bundled lib files, and then erases the annotation when it writes JavaScript. The strings themselves are plain JavaScript primitives, immutable sequences of UTF-16 code units, and typeof on them gives back "string" and "boolean".`,
    `The syntax is a colon and the lowercase name, as in const handle: string. The trap is that TypeScript also has capital-letter types called String and Boolean. Those describe the wrapper objects you get from new String("x"), which nobody should create on purpose. A primitive string can be assigned to String, but a String object cannot be assigned back to string, and tsc will say so in plain words, with the code TS2345 when the value is passed to a function.`
  ],
  analogy: `A coin and a coin sealed inside a gift envelope are worth the same to a shopkeeper, but the vending machine only accepts the loose coin. The lowercase types describe the loose coin. The capitalised wrapper types describe the envelope, and anything that asks for a loose coin will turn the envelope down.`,
  wrongCode: `function normalizeUsername(input: string): string {
  return input.trim().toLowerCase();
}

const typed: String = "  Riya_K ";
console.log(normalizeUsername(typed));`,
  compilerError: `index.ts(6,31): error TS2345: Argument of type 'String' is not assignable to parameter of type 'string'.
  'string' is a primitive, but 'String' is a wrapper object. Prefer using 'string' when possible.`,
  code: `function normalizeUsername(input: string): string {
  return input.trim().toLowerCase();
}

const typed: string = "  Riya_K ";
const cleaned = normalizeUsername(typed);
const isLongEnough: boolean = cleaned.length >= 5;

console.log(\`[\${cleaned}]\`, typeof cleaned);
console.log(isLongEnough, typeof isLongEnough);`,
  compilerResult: `No errors. Both annotations could be dropped, because the initializers already infer string and boolean.`,
  output: `[riya_k] string
true boolean`,
  note: `The message says it outright: 'string' is a primitive, but 'String' is a wrapper object. If you ever see a capital S in your own annotation, change it.`,
  mistakes: [
    `Writing String, Number or Boolean in a parameter list because the capitalised name looks like a class you know from other languages.`,
    `Creating wrapper objects with new String(), new Number() or new Boolean(). They are objects, so comparisons and truthiness behave differently from the primitive.`,
    `Reading the word string in an error message as the runtime value type. It is a compile-time label only and disappears from the output.`
  ],
  edgeCases: [
    `typeof new String("a") is "object" and "a" instanceof String is false. Two String objects holding the same text are not === to each other, because objects compare by identity.`,
    `A primitive string used with a dot, such as "abc".length, is boxed into a temporary String object for that single operation and thrown away. You never see the wrapper, and the cost is tiny in modern engines.`,
    `Under the strict flag, an empty string is still a string. The type does not tell you whether the value is useful, so the length check in the example is real runtime work.`
  ],
  subsections: [
    {
      heading: `1.1 Quotes, escape sequences and multi-line text`,
      level: `beginner`,
      paragraphs: [
        `You can write a string literal with single quotes, double quotes or backticks. Single and double quotes behave identically, so pick one for the whole codebase and let a formatter enforce it. Inside them a backslash starts an escape sequence: \\n is a new line, \\t is a tab, \\\\ is one backslash, and \\u00e9 or \\u{1F600} lets you write any character without typing it.`,
        `Plain quotes cannot span lines. If you press Enter in the middle of a single-quoted string the scanner reports TS1002, Unterminated string literal, and then a pile of follow-up errors for every later line, because it keeps trying to read your second line as code. Only the backtick form accepts a real line break.`,
        `Windows paths are where escapes bite. In the string "C:\\\\new\\\\table" you must double every backslash or the engine turns the first one into a newline and the second into a tab. The fixed version in this example prints a message with a tab and a new line to show the escapes working.`
      ],
      analogy: `Writing a note on a library return slip: a new line is you starting a fresh row on the slip, a tab is a gap before the next column. An escape sequence is the shorthand you write instead of drawing the gap yourself.`,
      wrongCode: `const reminder = 'Return by Friday
or pay a late fee';`,
      compilerError: `index.ts(1,35): error TS1002: Unterminated string literal.`,
      code: `const reminder = 'Return by Friday\\nor pay a late fee';
const cardLine = "Member:\\tRiya Kapoor\\nBooks out:\\t3";
const exportFolder = "C:\\\\library\\\\exports";

console.log(reminder);
console.log(cardLine);
console.log(exportFolder);`,
      compilerResult: `No errors. Each constant is inferred as string, and the literal types stay narrow only because they are const.`,
      output: `Return by Friday
or pay a late fee
Member:	Riya Kapoor
Books out:	3
C:\\library\\exports`,
      note: `Single versus double quotes is a style choice. Backticks are not: they change the literal into a template, so switch to them deliberately.`
    },
    {
      heading: `1.2 Template literals and what the compiler emits per target`,
      level: `beginner`,
      paragraphs: [
        `A template literal is a string in backticks where \${expression} is replaced by the value of the expression, converted to text. It also keeps line breaks exactly as typed, so a message with two lines no longer needs \\n. Because of this, it is the normal way to build messages in modern code, and the result is just a string.`,
        `The part people do not expect is that tsc rewrites templates when your target is old. With target ES2015 and above the backticks pass through untouched. With target ES5 the compiler turns the template into calls to concat, which is what the emitted JavaScript below shows. The behaviour is the same, only the spelling of the output changes, and you can see this whenever you open the compiled file.`,
        `The interpolated expression can be anything, including a function call or a ternary, and it ends up wrapped in String conversion rules. That means an object inside \${} prints as [object Object] and null prints as the word null, so the compiler will not warn you about a silly interpolation. A lint rule can.`
      ],
      analogy: `A mail-merge letter with a gap that says Dear, then the member's name, then a gap for the date. You print the letter once per member, and the printer fills in each gap. An old printer needs the letter cut into strips and glued back together, and that is what the ES5 emit does.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES5",
    "strict": true
  }
}`,
      code: `const username = "riya_k";
const attemptsLeft = 3;

const warning = \`Hello \${username}, you have \${attemptsLeft} login attempts left.
The next failure locks the account for \${attemptsLeft * 5} minutes.\`;

console.log(warning);`,
      compilerResult: `No errors. With target ES5 this program still compiles, because template literals are downleveled.`,
      emittedJs: `var username = "riya_k";
var attemptsLeft = 3;
var warning = "Hello ".concat(username, ", you have ").concat(attemptsLeft, " login attempts left.\\nThe next failure locks the account for ").concat(attemptsLeft * 5, " minutes.");
console.log(warning);`,
      output: `Hello riya_k, you have 3 login attempts left.
The next failure locks the account for 15 minutes.`,
      note: `When a message looks wrong at runtime, read the emitted JavaScript. It is the shortest way to find out whether a concatenation or an interpolation caused it.`
    },
    {
      heading: `1.3 length, UTF-16 code units and why strings are immutable`,
      level: `intermediate`,
      paragraphs: [
        `The length of a string is the number of UTF-16 code units, not the number of characters a person would count. Most text you type is one unit per character, but the combining accent in a decomposed é and an emoji each take extra units. The example below shows an accented title counted as 4 or 5 depending on how it was typed, and a face emoji that counts as 2.`,
        `That is why normalize("NFC") exists: it folds the two spellings of é into the single precomposed form so that an equality test works. Spreading a string, as in [...text], walks code points instead of code units, which fixes the emoji count but still does not match what a reader sees for flags or family emoji.`,
        `Strings are also immutable. Assigning to text[0] is rejected by the compiler with TS2542, and it throws a TypeError at runtime in strict mode, so every string method that looks like it modifies a string really returns a new one. Build the new text from pieces and assign it to a new variable.`
      ],
      analogy: `A printed library card is stamped once. If the holder's name is misspelled you do not edit the ink, you print a new card. Length is the number of stamps pressed into the card, and a fancy symbol sometimes needs two stamps.`,
      wrongCode: `const holder = "riya";
holder[0] = "R";`,
      compilerError: `index.ts(2,1): error TS2542: Index signature in type 'String' only permits reading.`,
      code: `const holder = "riya";
const capitalised = holder[0].toUpperCase() + holder.slice(1);
console.log(holder, capitalised);

const accented: string = "caf\\u00e9";
const decomposed: string = "cafe\\u0301";
const faceCard = "A\\u{1F600}";
console.log(accented.length, decomposed.length, accented === decomposed);
console.log(accented === decomposed.normalize("NFC"));
console.log(faceCard.length, [...faceCard].length);`,
      compilerResult: `No errors. holder[0] is typed as string, because TypeScript does not model out-of-range reads unless noUncheckedIndexedAccess is on.`,
      output: `riya Riya
4 5 false
true
3 2`,
      note: `Never use length to enforce a visible character limit on a name field without normalizing first. A 10-unit limit can cut an emoji in half.`
    },
    {
      heading: `1.4 boolean, truthiness and accidental coercion`,
      level: `beginner`,
      paragraphs: [
        `A boolean has exactly two values, true and false, and the compiler infers boolean from any comparison. JavaScript will accept any value in an if, so strings, numbers and objects get converted to true or false on the spot. The falsy set is short: false, 0, -0, 0n, an empty string, null, undefined and NaN. Everything else is truthy, including the string "false" and the string "0".`,
        `This is where a rules checker goes wrong. Reading an environment-style flag such as rememberMe from a form gives you a string, and writing it into a boolean variable fails with TS2322. The fix is a comparison, flag === "true", which produces a real boolean. Calling Boolean("false") does not parse anything; it returns true because the string is not empty.`,
        `Boolean(x) as a function converts, while new Boolean(x) builds a wrapper object that is always truthy even when it wraps false. The example prints that as well. Stick with === for comparisons, since == applies conversions that are hard to remember, and test explicitly for the thing you care about, such as length greater than zero, instead of relying on a bare truthiness check.`
      ],
      analogy: `A light switch is on or off. A form field that says "off" is a sticker on the wall that spells the word, not the switch itself. To know whether the light is on you have to read the sticker and compare it with the word you expect.`,
      wrongCode: `const rememberFlag = "false";
const rememberMe: boolean = rememberFlag;`,
      compilerError: `index.ts(2,7): error TS2322: Type 'string' is not assignable to type 'boolean'.`,
      code: `const passwordInput = "";
const rememberFlag: string = "false";

const rememberMe: boolean = rememberFlag === "true";
console.log(Boolean(passwordInput), Boolean(rememberFlag), rememberMe);

const strong = passwordInput.length >= 8 && /\\d/.test(passwordInput);
console.log(strong);

const boxed = new Boolean(false);
console.log(boxed ? "truthy" : "falsy", boxed.valueOf());`,
      compilerResult: `No errors. The type of strong is boolean, and the new Boolean() object is typed Boolean, the capital-letter wrapper.`,
      output: `false true false
false
truthy false`,
      note: `Double negation (!!value) is the quick way to coerce, but a named comparison reads better and survives a code review.`
    }
  ]
};

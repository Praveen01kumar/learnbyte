import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Computing with case in conditional types`,
  level: `advanced`,
  paragraphs: [
    `Lowercase becomes more interesting as one step in a larger type. A conditional type can convert both sides and compare them, which gives you a case-insensitive test. It can check whether a name is written fully in capitals, or translate between naming styles.`,
    `A test for "is this text upper case" is short: S extends Uppercase<S>. If converting changes nothing, the text was already in capitals. Remember that such a conditional distributes over a union, so you get one answer for each member unless you wrap both sides in square brackets.`,
    `These types are read far more often than they are written. Name each step. A chain of five nested conditions with an Uppercase in the middle is a puzzle for the next person, who may be you in March.`
  ],
  analogy: `To find out whether a picture is already hanging straight, hold a spirit level against it. If nothing needs correcting, it was straight. You do not need a separate definition of crooked.`,
  wrongCode: `type SameWord<A extends string, B extends string> =
  Lowercase<A> extends Lowercase<B> ? true : false;

const match: SameWord<"GitHub", "gitlab"> = true;`,
  compilerError: `index.ts(4,7): error TS2322: Type 'true' is not assignable to type 'false'.`,
  code: `type SameWord<A extends string, B extends string> =
  Lowercase<A> extends Lowercase<B> ? true : false;
type IsShouting<S extends string> = S extends Uppercase<S> ? "loud" : "calm";

function sameWord<A extends string, B extends string>(a: A, b: B): SameWord<A, B> {
  return (a.toLowerCase() === b.toLowerCase()) as SameWord<A, B>;
}

const same: true = sameWord("GitHub", "GITHUB");
const mood: IsShouting<"SALE"> = "loud";
const other: IsShouting<"Sale"> = "calm";
console.log(same, mood, other);`,
  compilerResult: `No errors.`,
  output: `true loud calm`,
  note: `IsShouting<"404"> is "loud". No letters means nothing to convert, and the test calls that upper case.`,
  mistakes: [
    `Building a case-insensitive union by listing all spellings. A word of ten letters has 1,024 of them.`,
    `Expecting the conditional to be evaluated inside a generic function body, where T is not known yet. It is computed for callers, not for you.`
  ],
  edgeCases: [
    `Recursive types over single characters hit the instantiation depth limit on long strings. Keep them for identifiers, not for paragraphs.`
  ],
  subsections: [
    {
      heading: `5.1 From camelCase to CONSTANT_CASE`,
      level: `advanced`,
      paragraphs: [
        `To derive environment variable names from option names, you need an underscore in front of each capital and everything in upper case. The type walks through the text one character at a time. If a character is equal to its upper case form and different from its lower case form, it is a capital letter and starts a new word.`,
        `The matching function uses a short regular expression. Test both with the same names, because this is where types and values drift apart most easily.`
      ],
      analogy: `When you spell a long name over the phone you pause before each new part and speak louder. The listener writes down the pauses as well.`,
      wrongCode: `type Constant<S extends string> = S extends \`\${infer Char}\${infer Rest}\`
  ? Char extends Lowercase<Char>
    ? \`\${Uppercase<Char>}\${Constant<Rest>}\`
    : \`_\${Char}\${Constant<Rest>}\`
  : "";

const variable: Constant<"maxUploadSize"> = "MAX_UPLOADSIZE";`,
      compilerError: `index.ts(7,7): error TS2322: Type '"MAX_UPLOADSIZE"' is not assignable to type '"MAX_UPLOAD_SIZE"'.`,
      code: `type Constant<S extends string> = S extends \`\${infer Char}\${infer Rest}\`
  ? Char extends Lowercase<Char>
    ? \`\${Uppercase<Char>}\${Constant<Rest>}\`
    : \`_\${Char}\${Constant<Rest>}\`
  : "";

function constantCase<S extends string>(name: S): Constant<S> {
  return name.replace(/[A-Z]/g, (letter) => "_" + letter).toUpperCase() as Constant<S>;
}

const variable: "MAX_UPLOAD_SIZE" = constantCase("maxUploadSize");
console.log(variable);
console.log(constantCase("retries"), constantCase("apiURL"));`,
      compilerResult: `No errors.`,
      output: `MAX_UPLOAD_SIZE
RETRIES API_U_R_L`,
      note: `Acronyms come out badly: apiURL becomes API_U_R_L in the type and at runtime. They agree, which is good, and both are ugly, which is a reason to write apiUrl.`
    },
    {
      heading: `5.2 Overlap with string methods in a chain`,
      level: `advanced`,
      paragraphs: [
        `Sometimes a chain of string calls is what produces the normalised value: trim, lower-case, replace spaces with hyphens. Each method returns string, so whatever the input type was, it is forgotten after the first call. Do not try to type each step. Type the whole chain as one named operation and assert at the end.`,
        `What the result type promises should match what the chain does. If replace can put capitals back in, Lowercase<string> is a false promise. Order the steps so that the case conversion is last, or keep replacements free of letters.`
      ],
      analogy: `A car wash does soap, rinse and wax. You get one receipt that says "washed", not a certificate for each brush.`,
      wrongCode: `type Slug = Lowercase<string>;

function slugify(title: string): Slug {
  return title.trim().replace(/\\s+/g, "-").toLowerCase();
}`,
      compilerError: `index.ts(4,3): error TS2322: Type 'string' is not assignable to type 'Lowercase<string>'.`,
      code: `type Slug = Lowercase<string>;

function slugify(title: string): Slug {
  const joined = title.trim().replace(/&/g, "And").replace(/[^A-Za-z0-9]+/g, "-");
  return joined.toLowerCase() as Slug;
}

const pages = new Map<Slug, string>();
for (const title of ["Salt & Pepper", "  Knife Skills 101 "]) {
  pages.set(slugify(title), title.trim());
}

console.log([...pages.keys()]);
console.log(pages.get("knife-skills-101"));`,
      compilerResult: `No errors.`,
      output: `[ 'salt-and-pepper', 'knife-skills-101' ]
Knife Skills 101`,
      note: `The last lookup passes a literal, and the compiler checks its spelling. pages.get("Knife-Skills-101") would be an error.`
    }
  ]
};

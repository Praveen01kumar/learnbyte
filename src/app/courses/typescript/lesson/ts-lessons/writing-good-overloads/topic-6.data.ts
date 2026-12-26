import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. What overloads cost your callers`,
  level: `advanced`,
  paragraphs: [
    `A function is not only called. It is passed to map, wrapped in a debounce, mocked in a test, and fed to utility types. In all those places the compiler needs one signature, and an overloaded function has several. Inference then uses the last one in the list, whatever the arguments are.`,
    `This is a second reason to think about order. The last signature is the one that ReturnType, Parameters and generic callbacks see. If you finish with the general form, those tools give a wide and truthful answer. If you finish with an exotic special case, they give a precise and mostly wrong one.`,
    `Contextual typing suffers in a similar way. If a parameter is a callback and the overloads expect callbacks with different parameter lists, an arrow function without annotations may get no types from the context at all. Then your users see complaints about implicit any in code that looks harmless.`
  ],
  analogy: `A person with three phone numbers is easy to reach if you know which one to dial. A form with a single field for "phone" will hold only one, and usually it is the last one they mentioned.`,
  wrongCode: `function half(amount: number): number;
function half(amount: bigint): bigint;
function half(amount: number | bigint): number | bigint {
  return typeof amount === "bigint" ? amount / 2n : amount / 2;
}

const portions = [6, 9].map(half);`,
  compilerError: `index.ts(7,29): error TS2345: Argument of type '{ (amount: number): number; (amount: bigint): bigint; }' is not assignable to parameter of type '(value: number, index: number, array: number[]) => bigint'.
  Type 'number' is not assignable to type 'bigint'.`,
  code: `function half(amount: number): number;
function half(amount: bigint): bigint;
function half(amount: number | bigint): number | bigint {
  return typeof amount === "bigint" ? amount / 2n : amount / 2;
}

const portions = [6, 9].map((amount) => half(amount));
console.log(portions.join(" "));
console.log([10n, 7n].map((amount) => half(amount)).join(" "));`,
  compilerResult: `No errors. Inside the arrow function amount is a number, so the call resolves normally.`,
  output: `3 4.5
5 3`,
  note: `When you see an overloaded function passed by name and an error that mentions a type you never used, wrap it in an arrow function.`,
  mistakes: [
    `Overloading functions which are mainly meant to be passed as callbacks. Give them one signature or two names.`,
    `Deriving types from an overloaded function with ReturnType and trusting the result without looking.`
  ],
  edgeCases: [
    `Long lists cost compile time too, because a failing call tries each signature and then reports on them. Two to four signatures are never a problem.`
  ],
  subsections: [
    {
      heading: `6.1 ReturnType only sees the last signature`,
      level: `advanced`,
      paragraphs: [
        `ReturnType<typeof fn> looks as if it should give the union of all results. It gives the result of the last overload. The same goes for Parameters and for every conditional type that uses infer on a function.`,
        `If other code needs these types, export them by name. A named type is better documentation than a derived one, and it does not depend on the order of a list in another file.`
      ],
      analogy: `Ask "what does this shop sell?" and the assistant reads you the last line of the price list. It is true, and it is not an answer to the question.`,
      wrongCode: `function fetchPlan(id: number): { id: number; steps: string[] };
function fetchPlan(ids: number[]): { count: number };
function fetchPlan(target: number | number[]): { id: number; steps: string[] } | { count: number } {
  return Array.isArray(target) ? { count: target.length } : { id: target, steps: ["dig", "plant"] };
}

type Plan = ReturnType<typeof fetchPlan>;
const plan: Plan = fetchPlan(7);`,
      compilerError: `index.ts(8,7): error TS2741: Property 'count' is missing in type '{ id: number; steps: string[]; }' but required in type '{ count: number; }'.`,
      code: `export interface GardenPlan {
  id: number;
  steps: string[];
}
export interface PlanSummary {
  count: number;
}

function fetchPlan(id: number): GardenPlan;
function fetchPlan(ids: number[]): PlanSummary;
function fetchPlan(target: number | number[]): GardenPlan | PlanSummary {
  return Array.isArray(target) ? { count: target.length } : { id: target, steps: ["dig", "plant"] };
}

const plan: GardenPlan = fetchPlan(7);
const summary: PlanSummary = fetchPlan([7, 8]);
console.log(plan.steps.join(" then "), summary.count);`,
      compilerResult: `No errors.`,
      output: `dig then plant 2`,
      note: `The same limit applies to jest style mock helpers that derive argument types. Expect them to know the last form only.`
    },
    {
      heading: `6.2 Splitting one overload into named functions`,
      level: `intermediate`,
      paragraphs: [
        `Look at the call sites before you publish. If every caller knows which form it wants, then the name could say so. parseDate and parseDateList are longer than parse and need no documentation, no order and no overload errors.`,
        `Overloads are worth their price when one name is what people expect, as in on(event, handler), or when an existing JavaScript API already works that way and you are describing it.`
      ],
      analogy: `One door marked "in or out, depending on what you carry" is clever. Two doors with a word on each are faster in a busy shop.`,
      wrongCode: `function crop(image: string, percent: number): string;
function crop(image: string, width: number, height: number): string;
function crop(image: string, first: number, height?: number): string {
  return height === undefined ? \`\${image} at \${first}%\` : \`\${image} to \${first}x\${height}\`;
}

crop("cover.png", "50%");`,
      compilerError: `index.ts(7,19): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `function cropByPercent(image: string, percent: number): string {
  return \`\${image} at \${percent}%\`;
}

function cropToSize(image: string, size: { width: number; height: number }): string {
  return \`\${image} to \${size.width}x\${size.height}\`;
}

console.log(cropByPercent("cover.png", 50));
console.log(cropToSize("cover.png", { width: 640, height: 360 }));`,
      compilerResult: `No errors.`,
      output: `cover.png at 50%
cover.png to 640x360`,
      note: `Notice what the error for "50%" leaves out. Two arguments fit only the first signature, so nobody mentions that a width and a height would also have been possible. Two names make both options visible.`
    }
  ]
};

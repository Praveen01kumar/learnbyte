import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Exercise 1: add several taxes with a rest parameter`,
    task: `Write addTaxes(amount, ...ratesPercent) that returns the amount plus each tax rate applied to the original amount (not compounded). With no rates it should return the amount unchanged. Annotate everything.`,
    hint: `The rest parameter is typed number[]. A for...of loop over it handles the empty case without any special code.`,
    solution: `function addTaxes(amount: number, ...ratesPercent: number[]): number {
  let total = amount;
  for (const rate of ratesPercent) {
    total += (amount * rate) / 100;
  }
  return total;
}

console.log(addTaxes(1000));
console.log(addTaxes(1000, 5, 12));`,
    expectedOutput: `1000
1170`
  },
  {
    title: `Exercise 2: combine price rules into one`,
    task: `Define a PriceRule type as a function from number to number. Write combine(...rules) that returns one PriceRule applying the given rules from left to right. Try it with a ten per cent discount followed by 18 per cent GST (round the GST result), and with no rules at all.`,
    hint: `reduce with the amount as the starting value does the left-to-right chaining. The returned function needs no annotations if the return type of combine is PriceRule.`,
    solution: `type PriceRule = (amount: number) => number;

const tenOff: PriceRule = (amount) => amount * 0.9;
const addGst: PriceRule = (amount) => Math.round(amount * 1.18);

function combine(...rules: PriceRule[]): PriceRule {
  return (amount) => rules.reduce((current, rule) => rule(current), amount);
}

const checkout = combine(tenOff, addGst);
console.log(checkout(1000));
console.log(combine()(500));`,
    expectedOutput: `1062
500`
  },
  {
    title: `Exercise 3: overloads keyed by a literal mode`,
    task: `Write splitTitle(title, mode) so that mode "slug" returns a hyphenated string and mode "words" returns an array of lower-case words. The call sites must get the exact result type without a cast: assign the results to a string and to a string[] variable to prove it.`,
    hint: `Two overload signatures with literal mode types, then one implementation whose mode parameter is the union of both literals.`,
    solution: `function splitTitle(title: string, mode: "slug"): string;
function splitTitle(title: string, mode: "words"): string[];
function splitTitle(title: string, mode: "slug" | "words"): string | string[] {
  const parts = title.trim().toLowerCase().split(" ");
  return mode === "slug" ? parts.join("-") : parts;
}

const asSlug: string = splitTitle("Annual Tax Summary", "slug");
const asWords: string[] = splitTitle("Annual Tax Summary", "words");
console.log(asSlug, asWords.length);`,
    expectedOutput: `annual-tax-summary 3`
  },
  {
    title: `Exercise 4: a generic fallback for a flaky task`,
    task: `Write withFallback<T>(task, fallback) that runs an async task and returns its result, or the fallback value when the task rejects. The result type must be Promise<T> for any T, and passing a fallback of the wrong type must be a compile error. Run it once with a task that works and once with one that throws.`,
    hint: `try with return await inside an async function. A bare catch without a binding is allowed, and you do not need the error here.`,
    solution: `async function withFallback<T>(task: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await task();
  } catch {
    return fallback;
  }
}

async function run(): Promise<void> {
  const loaded = await withFallback(async () => 18, 0);
  const failed = await withFallback(async (): Promise<number> => {
    throw new Error("offline");
  }, 0);
  console.log(loaded, failed);
}

run();`,
    expectedOutput: `18 0`
  },
  {
    title: `Exercise 5: narrow a queue with a type predicate`,
    task: `A queue holds email and SMS notices. Write a type predicate isSms and use it with filter so that the next line can read the phone property without a cast. Print the phone numbers.`,
    hint: `Give both interfaces a kind property with a literal type, and let the predicate compare it.`,
    solution: `interface EmailNotice { kind: "email"; to: string }
interface SmsNotice { kind: "sms"; phone: string }
type AnyNotice = EmailNotice | SmsNotice;

function isSms(notice: AnyNotice): notice is SmsNotice {
  return notice.kind === "sms";
}

const queue: AnyNotice[] = [
  { kind: "sms", phone: "555-0101" },
  { kind: "email", to: "asha@shop.test" },
  { kind: "sms", phone: "555-0102" },
];

console.log(queue.filter(isSms).map((notice) => notice.phone));`,
    expectedOutput: `[ '555-0101', '555-0102' ]`
  }
];

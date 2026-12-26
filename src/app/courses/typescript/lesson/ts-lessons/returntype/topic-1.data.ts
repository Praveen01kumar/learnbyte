import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Getting a type out of a function`,
  level: `beginner`,
  paragraphs: [
    `ReturnType takes one type argument, and it must be a function type. If you have an actual function, you get its type with typeof. The result is the type of the value the function returns, whether you annotated it or let TypeScript infer it.`,
    `The inferred case is where it shines. Many functions return an object literal nobody ever gave a name to. The compiler knows its shape exactly. ReturnType puts a handle on that knowledge, so you can use it in another signature.`,
    `What happens inside is plain. The compiler takes the function type, compares it with the pattern "takes anything, returns something", and answers with the something. The function is never called. You could apply it to a function that deletes a database, and nothing would be deleted.`
  ],
  analogy: `You want to buy a box for whatever the pottery teacher makes. Rather than asking her for measurements, you look at the finished bowl on her shelf. If she makes a larger one next year, you measure that.`,
  wrongCode: `function summarise(bids: number[]) {
  return { highest: Math.max(...bids), bidders: bids.length };
}

function print(summary: ReturnType<typeof summarise>): string {
  return \`\${summary.bidders} bidders, top bid \${summary.highestBid}\`;
}`,
  compilerError: `index.ts(6,57): error TS2551: Property 'highestBid' does not exist on type '{ highest: number; bidders: number; }'. Did you mean 'highest'?`,
  code: `function summarise(bids: number[]) {
  return { highest: Math.max(...bids), bidders: bids.length };
}

type Summary = ReturnType<typeof summarise>;

function print(summary: Summary): string {
  return \`\${summary.bidders} bidders, top bid \${summary.highest}\`;
}

const clock = summarise([120, 180, 155]);
console.log(print(clock));
console.log(print({ highest: 40, bidders: 1 }));`,
  compilerResult: `No errors. Summary is { highest: number; bidders: number }.`,
  output: `3 bidders, top bid 180
1 bidders, top bid 40`,
  note: `You do not need ReturnType for a local variable. const clock = summarise(...) already has the type. The helper is for places where you must write a type down.`,
  mistakes: [
    `Calling the function in the type position, as in ReturnType<typeof summarise()>. Types refer to the function, not to a call, and this is a syntax error.`,
    `Using it to annotate the function itself. A function cannot get its return type from its own return type.`
  ],
  edgeCases: [
    `Literal types can surprise you. A function that returns one of two string literals has the return type "on" | "off", but a string inside a returned object is widened to string.`
  ],
  subsections: [
    {
      heading: `1.1 typeof bridges values and types`,
      level: `beginner`,
      paragraphs: [
        `A function is a value. Angle brackets want a type. Writing ReturnType<summarise> therefore gives TS2749, and the message even suggests typeof. When you already have a function type, for example an alias, no typeof is needed because there is no value to ask.`,
        `A quick rule: if the thing in brackets exists at runtime, put typeof in front of it.`
      ],
      analogy: `On a form that asks for your profession you do not staple yourself to the paper. You write the word for what you do.`,
      wrongCode: `function readScale() {
  return { grams: 412, stable: true };
}

type Reading = ReturnType<readScale>;`,
      compilerError: `index.ts(5,27): error TS2749: 'readScale' refers to a value, but is being used as a type here. Did you mean 'typeof readScale'?`,
      code: `function readScale() {
  return { grams: 412, stable: true };
}
type Tare = (reading: Reading) => number;

type Reading = ReturnType<typeof readScale>;
type Net = ReturnType<Tare>;

const removeBowl: Tare = ({ grams }) => grams - 180;
const net: Net = removeBowl(readScale());
console.log(net, "g net");`,
      compilerResult: `No errors.`,
      output: `232 g net`,
      note: `Tare is a type and is used directly. readScale is a function and needs typeof. Both appear in the same few lines so you can compare them.`
    },
    {
      heading: `1.2 What functions without a result give you`,
      level: `beginner`,
      paragraphs: [
        `A function with no return statement has the return type void, and so does a function declaration whose body only throws. An arrow function that always throws is inferred as never. A type predicate function, the kind with value is string, simply returns boolean as far as ReturnType is concerned.`,
        `These details matter when you feed several functions into one type. A stray void in a union means that somewhere a branch gives nothing back.`
      ],
      analogy: `A vending machine that swallows your coin gives you nothing. A machine that explodes gives you nothing either, but it is a different kind of nothing.`,
      wrongCode: `function saveDraft(text: string) {
  console.log("saved", text.length);
}

const result: ReturnType<typeof saveDraft> = "saved";`,
      compilerError: `index.ts(5,7): error TS2322: Type 'string' is not assignable to type 'void'.`,
      code: `const isShort = (text: unknown): text is string => typeof text === "string" && text.length < 10;
const refuse = (reason: string) => {
  throw new Error(reason);
};
function saveDraft(text: string) {
  console.log("saved", text.length, "characters");
}

type Check = ReturnType<typeof isShort>;
type Refusal = ReturnType<typeof refuse>;
type Saved = ReturnType<typeof saveDraft>;

const outcomes: [Check, Saved] = [isShort("tiny"), saveDraft("a longer text")];
const refusals: Refusal[] = [];
console.log(outcomes, refusals.length);`,
      compilerResult: `No errors.`,
      output: `saved 13 characters
[ true, undefined ] 0`,
      note: `The array of Refusal can never hold an element, because no value has the type never. That is a true statement about a function that always throws.`
    }
  ]
};

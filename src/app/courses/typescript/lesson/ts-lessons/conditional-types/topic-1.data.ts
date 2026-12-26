import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A question with two possible types`,
  level: `beginner`,
  paragraphs: [
    `Read T extends { litres: number } ? "litres" : "pieces" aloud as: if a T can be used where an object with litres is needed, the answer is "litres", otherwise "pieces". Both branches are types. No JavaScript is produced and nothing is tested while your program runs.`,
    `You will nearly always see the question asked about a type parameter. A conditional on two fixed types compiles, but you already know the answer, so there is no point in writing it. The parameter is what turns the condition into something reusable.`,
    `When the parameter receives a concrete type, the compiler evaluates the condition on the spot and stores the result. Hover over an alias such as UnitOf<Paint> and the editor shows the chosen branch, not the question.`
  ],
  analogy: `At the hardware store the till asks one thing about every article: is it sold by volume? Paint gets a price per litre, hinges get a price per piece. The question is fixed, the article changes.`,
  wrongCode: `interface Paint { colour: string; litres: number }

type UnitOf<Item> = Item extends { litres: number } ? "litres" : "pieces";

const paintUnit: UnitOf<Paint> = "pieces";`,
  compilerError: `index.ts(5,7): error TS2322: Type '"pieces"' is not assignable to type '"litres"'.`,
  code: `interface Paint { colour: string; litres: number }
interface Hinge { widthMm: number }

type UnitOf<Item> = Item extends { litres: number } ? "litres" : "pieces";

const paintUnit: UnitOf<Paint> = "litres";
const hingeUnit: UnitOf<Hinge> = "pieces";

console.log(\`paint in \${paintUnit}, hinges in \${hingeUnit}\`);`,
  compilerResult: `No errors.`,
  output: `paint in litres, hinges in pieces`,
  note: `The error says that "pieces" is not assignable to "litres". The condition is gone from the message, because the answer had been worked out before the assignment was checked.`,
  mistakes: [
    `Trying to use a runtime value in the condition. The condition compares types, so a variable has to pass through typeof first.`,
    `Confusing the two uses of extends. After a type parameter in angle brackets it is a constraint that rejects callers. In front of a question mark it is a question that rejects nobody.`
  ],
  edgeCases: [
    `Whitespace and line breaks do not matter. Put the question on one line and each branch on its own line as soon as the expression grows.`
  ],
  subsections: [
    {
      heading: `1.1 What extends really tests`,
      level: `beginner`,
      paragraphs: [
        `The test is assignability, the same relation the compiler uses for arguments. A literal is assignable to its base type, not the other way round. An object with more properties is assignable to one with fewer. Beginners tend to read extends as "is bigger than", and for object types that intuition points in the right direction only by accident.`,
        `A quick way to predict the answer: imagine a variable of the right-hand type and ask whether you could store a value of the left-hand type in it.`
      ],
      analogy: `Every sourdough is a bread, so it may go on the shelf marked bread. The shelf marked sourdough does not take every bread.`,
      wrongCode: `type Fits<A, B> = A extends B ? "fits" : "does not fit";

const breadOnSourdoughShelf: Fits<string, "sourdough"> = "fits";`,
      compilerError: `index.ts(3,7): error TS2322: Type '"fits"' is not assignable to type '"does not fit"'.`,
      code: `type Fits<A, B> = A extends B ? "fits" : "does not fit";

const literalToString: Fits<"sourdough", string> = "fits";
const stringToLiteral: Fits<string, "sourdough"> = "does not fit";
const moreProperties: Fits<{ kind: string; grams: number }, { kind: string }> = "fits";
const fewerProperties: Fits<{ kind: string }, { kind: string; grams: number }> = "does not fit";

console.log(literalToString, "/", stringToLiteral);
console.log(moreProperties, "/", fewerProperties);`,
      compilerResult: `No errors.`,
      output: `fits / does not fit
fits / does not fit`,
      note: `Fits is worth keeping in a scratch file. When a conditional surprises you, put the two types in and see what the compiler thinks.`
    },
    {
      heading: `1.2 Chain conditions like else if`,
      level: `intermediate`,
      paragraphs: [
        `A branch may hold another conditional. Laid out one question per line, a chain reads like a list of cases, and the first match wins. That makes the order significant: put the narrow cases above the wide ones.`,
        `End the chain with something deliberate. never in the last branch turns an unsupported type into an error at the place where it is used, which beats silently falling back to string.`
      ],
      analogy: `A triage nurse asks: not breathing? bleeding? sprained? The first yes decides the queue. Ask "does it hurt?" first and everybody lands in the same line.`,
      wrongCode: `type Widget<T> =
  T extends boolean ? "checkbox" :
  T extends number ? "slider" :
  T extends Date ? "calendar" :
  never;

const widget: Widget<symbol> = "checkbox";`,
      compilerError: `index.ts(7,7): error TS2322: Type 'string' is not assignable to type 'never'.`,
      code: `type Widget<T> =
  T extends boolean ? "checkbox" :
  T extends number ? "slider" :
  T extends Date ? "calendar" :
  never;

interface AlarmForm {
  volume: number;
  snooze: boolean;
  startsOn: Date;
}

const widgets: { [K in keyof AlarmForm]: Widget<AlarmForm[K]> } = {
  volume: "slider",
  snooze: "checkbox",
  startsOn: "calendar",
};
console.log(Object.values(widgets).join(", "));`,
      compilerResult: `No errors.`,
      output: `slider, checkbox, calendar`,
      note: `Past four or five cases, a lookup interface indexed by a key is easier to read and quicker to change. Chains are for questions that a key cannot answer.`
    },
    {
      heading: `1.3 What the true branch knows`,
      level: `intermediate`,
      paragraphs: [
        `Inside the true branch the compiler remembers the condition. After T extends { iban: string } it lets you write T["iban"], although T itself has no constraint. Outside the condition the same expression is an error, TS2536.`,
        `You can use this to write types that accept anything and read a property only where it exists. The alternative is a constraint, which refuses callers without the property. Both are valid. Ask yourself whether a missing property is a normal case or a mistake.`
      ],
      analogy: `Once the guard has seen your ticket, nobody inside the hall asks whether you have one. Out on the street the question is still open.`,
      wrongCode: `type AccountNumber<T> = T["iban"];`,
      compilerError: `index.ts(1,25): error TS2536: Type '"iban"' cannot be used to index type 'T'.`,
      code: `type AccountNumber<T> = T extends { iban: string } ? T["iban"] : "cash";

interface Supplier { name: string; iban: string }
interface MarketStall { name: string }

const supplier: Supplier = { name: "Kern Tools", iban: "NL00-DEMO-01" };
const transfer: AccountNumber<Supplier> = supplier.iban;
const stall: AccountNumber<MarketStall> = "cash";

console.log(transfer, stall);`,
      compilerResult: `No errors.`,
      output: `NL00-DEMO-01 cash`,
      note: `The false branch learns nothing. TypeScript has no "T is not a Supplier" type, so you cannot rely on the opposite being recorded.`
    }
  ]
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Optional and rest elements`,
  level: `intermediate`,
  paragraphs: [
    `Not every list has a fixed length. A question mark after an element type makes it optional, and its type then includes undefined. Optional elements stand after all required ones, for the same reason as optional parameters.`,
    `Three dots introduce a rest element: [string, ...number[]] is a string followed by any number of numbers, including none. A tuple can have only one of those, but it does not have to be at the end.`,
    `These two let you write down formats like "a name, then at least one score", which ordinary arrays cannot express. The length property reflects it: a union such as 2 | 3 with optional elements, plain number as soon as there is a rest.`
  ],
  analogy: `A train has one engine, possibly a dining car, and as many carriages as needed. You would not call it a train without the engine.`,
  wrongCode: `type ScoreLine = [player: string, first: number, ...more: number[]];

const lines: ScoreLine[] = [["Anouk", 9, 7, 10], ["Bela"]];`,
  compilerError: `index.ts(3,50): error TS2322: Type '[string]' is not assignable to type 'ScoreLine'.
  Source has 1 element(s) but target requires 2.`,
  code: `type ScoreLine = [player: string, first: number, ...more: number[]];

function best([player, ...scores]: ScoreLine): string {
  return \`\${player}: \${Math.max(...scores)}\`;
}

const lines: ScoreLine[] = [["Anouk", 9, 7, 10], ["Bela", 6]];
for (const line of lines) {
  console.log(best(line));
}`,
  compilerResult: `No errors. scores has the type [first: number, ...more: number[]], so the compiler knows that it is not empty.`,
  output: `Anouk: 10
Bela: 6`,
  note: `Math.max() without arguments is -Infinity. The required first score rules that case out in the type.`,
  mistakes: [
    `Placing an optional element in front of a required one. That is TS1257.`,
    `Forgetting that an optional element may also be filled with undefined explicitly, which still counts towards the length.`
  ],
  edgeCases: [
    `A tuple with only a rest element, [...number[]], is the same as number[].`
  ],
  subsections: [
    {
      heading: `1.1 Optional elements and the length`,
      level: `intermediate`,
      paragraphs: [
        `Reading an optional element gives its type or undefined, so compare the element itself before you use it. That works by index as well as after destructuring. Checking the length instead looks tempting and does not help: after shipment.length === 3 the type of the third element still contains undefined, because somebody may have passed undefined on purpose.`,
        `Use this for formats with a trailing extra: a date with or without time, a price with or without currency.`
      ],
      analogy: `An envelope may or may not contain a photo. A thick envelope is a hint, but only looking inside settles it.`,
      wrongCode: `type Shipment = [code: string, kilos: number, insuredFor?: number];

function insurance(shipment: Shipment): string {
  return shipment[2].toFixed(2);
}`,
      compilerError: `index.ts(4,10): error TS2532: Object is possibly 'undefined'.`,
      code: `type Shipment = [code: string, kilos: number, insuredFor?: number];

function insurance(shipment: Shipment): string {
  const [code, , amount] = shipment;
  if (amount === undefined) {
    return \`\${code} not insured\`;
  }
  return \`\${code} insured for \${amount.toFixed(2)}\`;
}

console.log(insurance(["NX-1", 2.5, 300]));
console.log(insurance(["NX-2", 0.4]));
console.log(insurance(["NX-3", 1.1, undefined]));`,
      compilerResult: `No errors.`,
      output: `NX-1 insured for 300.00
NX-2 not insured
NX-3 not insured`,
      note: `If you find yourself with two or more optional elements, an object with named optional properties is easier to call: nobody wants to pass undefined just to reach the last slot.`
    },
    {
      heading: `1.2 A rest element at the start or in the middle`,
      level: `advanced`,
      paragraphs: [
        `Since 4.2 the rest element may be followed by required ones. [...string[], number] is any number of words with a number at the end. This describes argument lists in the older Node style, where the callback comes last.`,
        `Reading from the end is awkward by index, since the position depends on the length. Destructuring does not help either, JavaScript allows a rest only at the end. Use at(-1) or slice and be prepared to help the compiler.`
      ],
      analogy: `The last person to leave turns off the light. You know who has the job without knowing how many people were in the office.`,
      wrongCode: `type Itinerary = [...stops: string[], nights: number];

const shortTrip: Itinerary = ["Ghent", "Bruges"];`,
      compilerError: `index.ts(3,7): error TS2322: Type '[string, string]' is not assignable to type 'Itinerary'.
  Type at position 1 in source is not compatible with type at position 1 in target.
    Type 'string' is not assignable to type 'number'.`,
      code: `type Itinerary = [...stops: string[], nights: number];

function summary(...itinerary: Itinerary): string {
  const stops = itinerary.filter((part): part is string => typeof part === "string");
  const nights = itinerary[itinerary.length - 1];
  return \`\${stops.join(" > ")} (\${nights} nights)\`;
}

console.log(summary("Ghent", "Bruges", 3));
console.log(summary("Porto", "Braga", "Vigo", 6));`,
      compilerResult: `No errors.`,
      output: `Ghent > Bruges (3 nights)
Porto > Braga > Vigo (6 nights)`,
      note: `For an API of your own, put the fixed argument first. It is easier to implement, to type and to call.`
    }
  ]
};

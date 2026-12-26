import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Rest parameters typed with a tuple`,
  level: `intermediate`,
  paragraphs: [
    `So far the rest type was an array: any number of the same. It may also be a tuple. Then the length and the type of every position are fixed. ...args: [city: string, days: number] behaves for the caller exactly like two ordinary parameters.`,
    `Why bother? Because now the argument list as a whole is a type. It can have a name, be reused in several functions, be stored in a queue or be computed from something else. Think of it as the row of blanks on a form that you can copy to another form.`,
    `The labels in the tuple are for people. They appear in editor hints as parameter names. Labelled tuples exist since TypeScript 4.0.`
  ],
  analogy: `A courier company has a standard waybill: sender, recipient, weight. Every branch uses the same one, and completed ones can be stacked and processed at night.`,
  wrongCode: `type ForecastArgs = [city: string, days: number];

function requestForecast(...[city, days]: ForecastArgs): string {
  return \`\${city}, next \${days} days\`;
}

requestForecast("Turin");
requestForecast(3, "Turin");`,
  compilerError: `index.ts(7,1): error TS2554: Expected 2 arguments, but got 1.
index.ts(8,17): error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.`,
  code: `type ForecastArgs = [city: string, days: number, hourly?: boolean];

function requestForecast(...[city, days, hourly = false]: ForecastArgs): string {
  return \`\${city}, next \${days} days\${hourly ? ", hourly" : ""}\`;
}

const waiting: ForecastArgs[] = [
  ["Turin", 3],
  ["Graz", 2, true],
];

console.log(requestForecast("Lyon", 5));
waiting.forEach((args) => console.log(requestForecast(...args)));`,
  compilerResult: `No errors.`,
  output: `Lyon, next 5 days
Turin, next 3 days
Graz, next 2 days, hourly`,
  note: `The queue in the example stores complete argument lists and replays them later. With separate parameters you would have needed an additional object type.`,
  mistakes: [
    `Using a tuple rest where three plain parameters would do. It only pays when the list is reused or calculated.`,
    `Forgetting the labels. A hint that shows args_0 and args_1 helps nobody.`
  ],
  edgeCases: [
    `A question mark in the tuple makes that argument optional, following the usual rule that optional positions come after required ones.`
  ],
  subsections: [
    {
      heading: `3.1 Several shapes in one signature`,
      level: `intermediate`,
      paragraphs: [
        `A union of tuples describes alternative argument lists. The first element can act as a tag: for "resize" you need two numbers, for "close" none. The compiler rejects each combination that is not in the list.`,
        `If you destructure the tuple in the parameter list, TypeScript connects the parts. After you have checked the tag, it knows whether the other values are there. That narrowing across destructured variables works from version 4.6 on. In many cases it is a compact alternative to overloads.`
      ],
      analogy: `At the post office "stamps" needs a number and "collect" needs a name. The clerk hears the first word and knows what to ask next.`,
      wrongCode: `type WindowCommand = [action: "close"] | [action: "resize", width: number, height: number];

function send(...command: WindowCommand): number {
  return command.length;
}

send("resize", 800);
send("close", 1, 2);`,
      compilerError: `index.ts(7,6): error TS2345: Argument of type '["resize", 800]' is not assignable to parameter of type 'WindowCommand'.
  Type '["resize", 800]' is not assignable to type '[action: "resize", width: number, height: number]'.
    Source has 2 element(s) but target requires 3.
index.ts(8,6): error TS2345: Argument of type '["close", 1, 2]' is not assignable to parameter of type 'WindowCommand'.
  Type '["close", 1, 2]' is not assignable to type '[action: "resize", width: number, height: number]'.
    Type at position 0 in source is not compatible with type at position 0 in target.
      Type '"close"' is not assignable to type '"resize"'.`,
      code: `type WindowCommand =
  | [action: "close"]
  | [action: "title", text: string]
  | [action: "resize", width: number, height: number];

function send(...[action, first, second]: WindowCommand): string {
  switch (action) {
    case "close":
      return "closing";
    case "title":
      return \`title is now \${first.toUpperCase()}\`;
    case "resize":
      return \`area \${first * second}\`;
  }
}

console.log(send("title", "inbox"));
console.log(send("resize", 800, 600));
console.log(send("close"));`,
      compilerResult: `No errors.`,
      output: `title is now INBOX
area 480000
closing`,
      note: `In the case for title the compiler knows that first is a string, in the case for resize that it is a number. If you collected the arguments into a normal array, you would need an assertion for that.`
    },
    {
      heading: `3.2 A fixed argument at the end`,
      level: `advanced`,
      paragraphs: [
        `In the syntax of JavaScript the rest parameter comes last. In a tuple type the open part may stand at the front or in the middle, from TypeScript 4.2 on: [...labels: string[], amount: number]. So you can type functions that take any number of labels and then a number.`,
        `The body does not get easier, because you have to take the array apart yourself. Destructuring from the back is not possible, and the types of the elements merge into a union when you slice. Use this for describing existing libraries. For a new function, put the fixed argument first.`
      ],
      analogy: `A train may have any number of carriages, and one locomotive at the end that pushes. You can operate it like that. Building a new line, you would pull.`,
      wrongCode: `type LabelsThenAmount = [...labels: string[], amount: number];

function book(...entry: LabelsThenAmount): number {
  return entry.length;
}

book("travel", "taxi");`,
      compilerError: `index.ts(7,6): error TS2345: Argument of type '["travel", "taxi"]' is not assignable to parameter of type '[...labels: string[], amount: number]'.
  Type at position 1 in source is not compatible with type at position 1 in target.
    Type 'string' is not assignable to type 'number'.`,
      code: `type LabelsThenAmount = [...labels: string[], amount: number];

function book(...entry: LabelsThenAmount): string {
  let amount = 0;
  const labels: string[] = [];
  for (const part of entry) {
    if (typeof part === "number") amount = part;
    else labels.push(part);
  }
  return \`\${labels.join("/") || "unsorted"}: \${amount.toFixed(2)}\`;
}

console.log(book("travel", "taxi", 18.5));
console.log(book(4));`,
      compilerResult: `No errors.`,
      output: `travel/taxi: 18.50
unsorted: 4.00`,
      note: `A callback at the end, as in older Node APIs, is the typical case where you need this form to describe reality.`
    }
  ]
};

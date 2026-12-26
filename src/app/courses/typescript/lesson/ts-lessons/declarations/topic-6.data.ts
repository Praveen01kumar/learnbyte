import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Declaration, expression or arrow`,
  level: `advanced`,
  paragraphs: [
    `All three produce functions, and most of the time all three would do. The differences are few. A declaration is hoisted and can be overloaded. A function expression is a value from the start, so a variable with a function type can check it. An arrow has no this of its own and is the shortest to write in place.`,
    `There is one thing a declaration cannot do: take its type from an alias. You have to repeat the parameter types in its signature. If ten functions must have the same shape, a const with a named function type states that intent, and a declaration does not.`,
    `A workable habit is to use declarations for the named functions of a module and arrows for callbacks. Your team may prefer otherwise. Consistency within the project is worth more than any argument for one form.`
  ],
  analogy: `A hammer, a mallet and the back of an axe all drive in a tent peg. You keep the hammer for most jobs and do not discuss it each time.`,
  diagram: `                          declaration   function expression   arrow
callable above its line   yes           no                    no
several overloads         yes           via a type            via a type
typed by an alias         no            yes                   yes
own this                  yes           yes                   no
can be a generator        yes           yes                   no`,
  wrongCode: `type Discount = (cents: number) => number;

const loyal: Discount = function (cents) {
  return cents * 0.9;
};

function clearance(cents): number {
  return cents * 0.5;
}`,
  compilerError: `index.ts(7,20): error TS7006: Parameter 'cents' implicitly has an 'any' type.`,
  code: `type Discount = (cents: number) => number;

const loyal: Discount = function (cents) {
  return Math.round(cents * 0.9);
};
const newsletter: Discount = (cents) => Math.max(cents - 500, 0);

function clearance(cents: number): number {
  return Math.round(cents * 0.5);
}

const offers: Discount[] = [loyal, newsletter, clearance];
console.log(offers.map((offer) => offer(1999)).join(" "));`,
  compilerResult: `No errors. clearance never mentions Discount and still fits into the array, because its shape matches.`,
  output: `1799 1499 1000`,
  note: `With satisfies Discount after the name in an export or a list you can have a declaration checked against an alias at the place of use.`,
  mistakes: [
    `Arguing about style in every review. Pick a rule, let the linter enforce it, move on.`,
    `Using a function expression where the inner this should be that of the surrounding method. This is a job for an arrow.`
  ],
  edgeCases: [
    `A named function expression, const run = function runJob() {}, shows runJob in stack traces, and that name is visible only inside the function.`
  ],
  subsections: [
    {
      heading: `6.1 this in a declared function`,
      level: `intermediate`,
      paragraphs: [
        `A declaration gets its this from the way it is called. Called plainly in a module, this is undefined. TypeScript therefore refuses to guess and reports an implicit any as soon as you use it without saying what it is.`,
        `You can declare it as a fake first parameter named this. It disappears from the output, and the compiler checks each call against it. There is a complete lesson on that, so take this as a signpost.`
      ],
      analogy: `"My desk" means something different depending on who says it. A note with those words is only useful if it is signed.`,
      wrongCode: `function introduce(): string {
  return \`I am \${this.callSign}\`;
}`,
      compilerError: `index.ts(2,18): error TS2683: 'this' implicitly has type 'any' because it does not have a type annotation.`,
      code: `interface Station {
  callSign: string;
}

function introduce(this: Station): string {
  return \`This is \${this.callSign}\`;
}

const lighthouse = { callSign: "Skerry Light", introduce };
console.log(lighthouse.introduce());
console.log(introduce.call({ callSign: "Harbour Control" }));`,
      compilerResult: `No errors.`,
      emittedJs: `function introduce() {
    return \`This is \${this.callSign}\`;
}
const lighthouse = { callSign: "Skerry Light", introduce };
console.log(lighthouse.introduce());
console.log(introduce.call({ callSign: "Harbour Control" }));`,
      output: `This is Skerry Light
This is Harbour Control`,
      note: `If a function takes its data as a parameter, none of this matters. Prefer introduce(station) unless you are writing methods.`
    },
    {
      heading: `6.2 Properties on a declared function`,
      level: `advanced`,
      paragraphs: [
        `Functions are objects, so JavaScript code sometimes hangs extra values on them: a counter, a default configuration, a version. TypeScript understands this pattern for function declarations. Assign the property in the same scope as the function and it becomes part of the function's type.`,
        `It is handy when you describe an existing library. In new code, two separate exports are usually easier to find.`
      ],
      analogy: `Somebody has tied a small tag with the opening hours to the bell at reception. Practical, once you know that one can look at the bell for information.`,
      wrongCode: `function convertTemperature(celsius: number): number {
  return celsius * 1.8 + 32;
}

console.log(convertTemperature.decimals);`,
      compilerError: `index.ts(5,32): error TS2339: Property 'decimals' does not exist on type '(celsius: number) => number'.`,
      code: `function convertTemperature(celsius: number): string {
  convertTemperature.calls += 1;
  return (celsius * 1.8 + 32).toFixed(convertTemperature.decimals);
}
convertTemperature.decimals = 1;
convertTemperature.calls = 0;

console.log(convertTemperature(21));
convertTemperature.decimals = 0;
console.log(convertTemperature(36.6));
console.log("calls:", convertTemperature.calls);`,
      compilerResult: `No errors.`,
      output: `69.8
98
calls: 2`,
      note: `These properties are shared by everybody who uses the function. Two parts of a program that want different settings will fight over them.`
    }
  ]
};

import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Customising the check and safer alternatives`,
  level: `advanced`,
  paragraphs: [
    `JavaScript lets a class define what instanceof means for it. If the class has a static method under the key Symbol.hasInstance, the operator calls that method with the left value and uses the boolean result. The prototype chain no longer matters.`,
    `TypeScript 5.0 allows it but takes no notice of the custom meaning: it still narrows to the instance type of the class. From 5.3 on, a type predicate on that method is used for narrowing. That is course only, not usable in this site's code.`,
    `So be careful. If your method returns true for values that do not have the shape of the class, the compiler hands you a wrong type without a warning.`
  ],
  analogy: `A club changes its rule from "born in this town" to "likes this town". The word "member" stays the same on all the forms, and people who read the forms draw the old conclusions.`,
  wrongCode: `class EvenNumber {
  readonly half: number = 0;
  static [Symbol.hasInstance](value: unknown): boolean {
    return typeof value === "number" && value % 2 === 0;
  }
}

const quantity: unknown = 12;
if (quantity instanceof EvenNumber) {
  console.log("half is", quantity.half);
}`,
  compilerError: `No compiler error. At runtime:
half is undefined`,
  code: `function isEven(value: unknown): value is number {
  return typeof value === "number" && value % 2 === 0;
}

const quantities: unknown[] = [12, 7, "8", 30];
for (const quantity of quantities) {
  console.log(quantity, isEven(quantity) ? \`half is \${quantity / 2}\` : "skipped");
}`,
  compilerResult: `No errors.`,
  output: `12 half is 6
7 skipped
8 skipped
30 half is 15`,
  note: `A named predicate says what it tests. An operator with changed behaviour surprises every reader who has not opened the class.`,
  mistakes: [
    `Overriding Symbol.hasInstance to make plain objects pass. Methods of the class will still be missing on them.`,
    `Using instanceof across package boundaries when a tag or code property would do.`
  ],
  edgeCases: [
    `Symbol.hasInstance is used by a few libraries to make several copies of themselves recognise each other's objects. That is a reasonable use, as the shape really is the same.`
  ],
  subsections: [
    {
      heading: `6.1 Private fields as proof of origin`,
      level: `advanced`,
      paragraphs: [
        `Since TypeScript 4.5 you can write #field in value inside the class. It asks whether the object really has this private field, and only the constructor of the class can put it there. The check cannot be fooled by Object.create or by a changed prototype.`,
        `Wrapped in a static predicate, it is the strictest guard available. It is also more limited, because objects from a second copy of the class fail, just as with instanceof.`
      ],
      analogy: `A banknote can be photocopied so that the picture matches. The metal thread inside the paper cannot be copied, and the machine at the till looks for that.`,
      wrongCode: `class Voucher {
  #code: string;
  constructor(code: string) {
    this.#code = code;
  }
  masked(): string {
    return this.#code.slice(0, 2) + "**";
  }
}

const copy: Voucher = { masked: () => "XX**" };`,
      compilerError: `index.ts(11,7): error TS2741: Property '#code' is missing in type '{ masked: () => string; }' but required in type 'Voucher'.`,
      code: `class Voucher {
  #code: string;
  constructor(code: string) {
    this.#code = code;
  }
  masked(): string {
    return this.#code.slice(0, 2) + "**";
  }
  static isGenuine(value: unknown): value is Voucher {
    return typeof value === "object" && value !== null && #code in value;
  }
}

const genuine = new Voucher("QX71");
const forged: unknown = Object.create(Voucher.prototype);
console.log(genuine instanceof Voucher, Voucher.isGenuine(genuine), genuine.masked());
console.log(forged instanceof Voucher, Voucher.isGenuine(forged));`,
      compilerResult: `No errors.`,
      output: `true true QX**
true false`,
      note: `For everyday code instanceof is enough. Reach for this when a method would crash on an object that was never constructed properly.`
    },
    {
      heading: `6.2 When a tag is the better design`,
      level: `intermediate`,
      paragraphs: [
        `Classes are not the only way to model alternatives. If the objects are pure data, travel as JSON, or need to be matched exhaustively, a union of plain types with a literal tag is simpler. It has no prototypes to lose.`,
        `Use classes and instanceof when objects have behaviour, private state or are created in one place. Errors are the clearest example, because they need the stack trace that the Error constructor records.`
      ],
      analogy: `For books in a public library a label with the shelf code is enough, and any branch can read it. A handmade violin is different: there the maker matters.`,
      wrongCode: `type Notice =
  | { type: "delay"; minutes: number }
  | { type: "cancelled"; reason: string };

function board(notice: Notice): string {
  return notice instanceof Object ? \`+\${notice.minutes} min\` : notice.reason;
}`,
      compilerError: `index.ts(6,48): error TS2339: Property 'minutes' does not exist on type 'Notice'.
  Property 'minutes' does not exist on type '{ type: "cancelled"; reason: string; }'.
index.ts(6,71): error TS2339: Property 'reason' does not exist on type 'never'.`,
      code: `type Notice =
  | { type: "delay"; minutes: number }
  | { type: "cancelled"; reason: string };

function board(notice: Notice): string {
  return notice.type === "delay" ? \`+\${notice.minutes} min\` : \`cancelled: \${notice.reason}\`;
}

const received = JSON.parse('[{"type":"delay","minutes":8},{"type":"cancelled","reason":"snow"}]') as Notice[];
console.log(received.map(board));`,
      compilerResult: `No errors.`,
      output: `[ '+8 min', 'cancelled: snow' ]`,
      note: `The tag survived JSON without any conversion. Do the validation of the incoming data separately, since the as in the example checks nothing.`
    }
  ]
};

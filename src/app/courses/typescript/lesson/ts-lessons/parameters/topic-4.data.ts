import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Optional parameters in function types`,
  level: `intermediate`,
  paragraphs: [
    `A function type can mark parameters as optional too. (text: string, width?: number) => string describes functions that may be called with one or with two arguments. The question mark is then a statement about the calls: whoever holds such a function is free to leave out the second argument.`,
    `That gives you the rule for assignments. A function which requires the second argument does not fit, because it might be called without it. A function with a default fits, since it copes with both cases. A function that ignores the parameter fits as well.`,
    `A default value itself cannot appear in a type. Types have no behaviour. You write the question mark in the type and the default in the implementation.`
  ],
  analogy: `An advertisement for a taxi says "luggage possible". Any driver who applies must be able to manage with and without suitcases. One who only drives with luggage is no use.`,
  wrongCode: `type Pad = (text: string, width?: number) => string;

const strictPad: Pad = (text: string, width: number) => text.padEnd(width, ".");`,
  compilerError: `index.ts(3,7): error TS2322: Type '(text: string, width: number) => string' is not assignable to type 'Pad'.
  Types of parameters 'width' and 'width' are incompatible.
    Type 'number | undefined' is not assignable to type 'number'.
      Type 'undefined' is not assignable to type 'number'.`,
  code: `type Pad = (text: string, width?: number) => string;

const dotted: Pad = (text, width = 10) => text.padEnd(width, ".");
const bracketed: Pad = (text) => \`[\${text}]\`;

for (const pad of [dotted, bracketed]) {
  console.log(pad("tea"), pad("tea", 5));
}`,
  compilerResult: `No errors.`,
  output: `tea....... tea..
[tea] [tea]`,
  note: `In the alias you see width?, in the arrow width = 10. The two belong together: one is the promise, the other the way to keep it.`,
  mistakes: [
    `Marking the parameters of a callback type as optional although you always pass them. Every callback then has to check for undefined for nothing.`,
    `Writing a default in a type alias or an interface. That is TS2371, because an initializer needs an implementation.`
  ],
  edgeCases: [
    `Methods in interfaces are compared more loosely than function types in this respect. A class method that requires an argument is accepted for an interface method with an optional one, so check such pairs yourself.`
  ],
  subsections: [
    {
      heading: `4.1 Adding a parameter later`,
      level: `intermediate`,
      paragraphs: [
        `An additional optional parameter at the end keeps all direct calls working. It is the usual way to extend a published function. There is one place where it can still bite: when somebody passes your function as a callback, the caller may supply more arguments than before.`,
        `Array.prototype.map hands over the index as its second argument. A formatter which gains an optional number as second parameter suddenly receives 0, 1, 2. The types match, so there is no error, and the output changes.`
      ],
      analogy: `You put a second letterbox on your door, labelled "urgent". From the next day on, the postman who always had two piles in his hand puts the second one into it.`,
      wrongCode: `const price = (cents: number, decimals = 2): string => (cents / 100).toFixed(decimals);

console.log([1250, 990, 499].map(price).join(" | "));`,
      compilerError: `No compiler error. At runtime:
13 | 9.9 | 4.99`,
      code: `const price = (cents: number, decimals = 2): string => (cents / 100).toFixed(decimals);

console.log([1250, 990, 499].map((cents) => price(cents)).join(" | "));

const formatPrice = (cents: number, { decimals = 2 }: { decimals?: number } = {}): string =>
  (cents / 100).toFixed(decimals);
console.log([1250, 990].map((cents) => formatPrice(cents, { decimals: 0 })).join(" | "));`,
      compilerResult: `No errors.`,
      output: `12.50 | 9.90 | 4.99
13 | 10`,
      note: `An options object as second parameter would have been safe. map passes a number there, and a number is not accepted as an options object with these properties.`
    },
    {
      heading: `4.2 Constructors and methods`,
      level: `intermediate`,
      paragraphs: [
        `Everything in this lesson applies to constructors and methods. Defaults combine well with parameter properties: private readonly retries = 3 declares the field, sets a default and keeps the type.`,
        `Overriding a method in a subclass is a case to look at twice. The subclass may accept more than the parent, for example by adding an optional parameter. Demanding an extra required one is an error, since code that knows only the parent would never pass it.`
      ],
      analogy: `A temp who replaces the receptionist may offer additional services. She may not suddenly insist on a password that no visitor has ever heard of.`,
      wrongCode: `class Alarm {
  ring(minutes = 1): string {
    return \`ringing \${minutes} min\`;
  }
}

class VillageAlarm extends Alarm {
  ring(minutes: number, village: string): string {
    return \`\${village}: \${super.ring(minutes)}\`;
  }
}`,
      compilerError: `index.ts(8,3): error TS2416: Property 'ring' in type 'VillageAlarm' is not assignable to the same property in base type 'Alarm'.
  Type '(minutes: number, village: string) => string' is not assignable to type '(minutes?: number) => string'.`,
      code: `class Alarm {
  constructor(private readonly tone = "bell") {}

  ring(minutes = 1): string {
    return \`\${this.tone} for \${minutes} min\`;
  }
}

class VillageAlarm extends Alarm {
  ring(minutes = 5, village?: string): string {
    return \`\${village ?? "everybody"}: \${super.ring(minutes)}\`;
  }
}

const alarms: Alarm[] = [new Alarm(), new VillageAlarm("siren")];
console.log(alarms.map((alarm) => alarm.ring()).join(" | "));
console.log(new VillageAlarm("horn").ring(2, "Upper Mill"));`,
      compilerResult: `No errors.`,
      output: `bell for 1 min | everybody: siren for 5 min
Upper Mill: horn for 2 min`,
      note: `The default of the subclass wins, even when the variable has the type of the parent. Different defaults in parent and child are legal and confusing, so avoid them.`
    }
  ]
};

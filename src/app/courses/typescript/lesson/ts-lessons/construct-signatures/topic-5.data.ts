import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Several signatures and callable constructors`,
  level: `advanced`,
  paragraphs: [
    `A type may contain more than one construct signature. The compiler goes through them from top to bottom, as with call overloads. Class declarations with constructor overloads produce exactly such a type.`,
    `It may also contain construct and call signatures side by side. Some built-ins are like that: Date() returns a text, new Date() an object, and Number("5") converts while new Number(5) wraps. A type with both describes such a value. You cannot write one as a class, because calling a class without new throws a TypeError.`,
    `Will you need this in new code? Hardly. You will read it, though, in the declarations of older libraries and in lib.es5.d.ts, where interface DateConstructor is a good specimen. If you have to type a library of that kind, this is the tool.`
  ],
  analogy: `In some cafés you can sit down and be served, or order at the counter. Both lead to coffee, but in one case you get a cup and in the other a paper beaker.`,
  wrongCode: `interface MoneyConstructor {
  new (cents: number): { cents: number };
  (cents: number): string;
}

class MoneyClass {
  constructor(readonly cents: number) {}
}

const Money: MoneyConstructor = MoneyClass;`,
  compilerError: `index.ts(10,7): error TS2322: Type 'typeof MoneyClass' is not assignable to type 'MoneyConstructor'.
  Type 'typeof MoneyClass' provides no match for the signature '(cents: number): string'.`,
  code: `interface Money {
  cents: number;
}
interface MoneyConstructor {
  new (cents: number): Money;
  (cents: number): string;
}

const Money = function (this: Money, cents: number) {
  if (new.target === undefined) {
    return \`\${(cents / 100).toFixed(2)} EUR\`;
  }
  this.cents = cents;
  return this;
} as object as MoneyConstructor;

const wallet = new Money(1250);
console.log(wallet.cents, Money(1250), wallet instanceof Money);`,
  compilerResult: `No errors.`,
  output: `1250 12.50 EUR true`,
  note: `new.target is undefined when a function is called without new. The assertion through object is unavoidable, since TypeScript does not derive a construct signature from a function.`,
  mistakes: [
    `Copying this pattern into new code to save callers the word new. A factory function next to a class is clearer.`,
    `Expecting a class to be callable without new. The compiler reports TS2348 and JavaScript would throw.`
  ],
  edgeCases: [
    `InstanceType and ConstructorParameters look at the last construct signature when there are several.`
  ],
  subsections: [
    {
      heading: `5.1 Typing an old constructor function`,
      level: `advanced`,
      paragraphs: [
        `Plenty of older JavaScript creates objects with functions and prototypes. When you use such code from TypeScript, you write an interface for the instance and one for the constructor, and connect them with the existing value. The usual home for this is a declaration file. In a single file it works the same way.`,
        `Convert to a class when you can. Until then the pair of interfaces gives users autocomplete, checks and a working instanceof.`
      ],
      analogy: `An old machine without a manual still runs. You do not rebuild it in order to use it, you write down what each lever does and stick the sheet on the side.`,
      wrongCode: `function Ferry(name: string) {
  return { name };
}
Ferry.prototype.dock = function () {
  return "docked";
};

const ferry = new Ferry("Aurora");`,
      compilerError: `index.ts(8,15): error TS7009: 'new' expression, whose target lacks a construct signature, implicitly has an 'any' type.`,
      code: `interface Ferry {
  name: string;
  dock(pier: number): string;
}
interface FerryConstructor {
  new (name: string): Ferry;
  prototype: Ferry;
}

const Ferry = function (this: Ferry, name: string) {
  this.name = name;
} as object as FerryConstructor;

Ferry.prototype.dock = function (pier) {
  return \`\${this.name} at pier \${pier}\`;
};

const ferry = new Ferry("Aurora");
console.log(ferry.dock(3), ferry instanceof Ferry);`,
      compilerResult: `No errors.`,
      output: `Aurora at pier 3 true`,
      note: `Because prototype is typed as Ferry, this and pier inside dock need no annotations. The type flows in from the left.`
    },
    {
      heading: `5.2 Constructor overloads in a type`,
      level: `advanced`,
      paragraphs: [
        `If the constructor of a class offers several forms, the type of the class has several construct signatures. You can write the same thing by hand to describe a class you receive. The class must provide each of the forms.`,
        `As with functions, a union argument does not match two signatures at once. Discriminate before you call new, or add a signature that takes the union.`
      ],
      analogy: `You can book the sports hall by the hour or by the season. The caretaker has a form for each. "One of the two, I'm not sure" is on neither.`,
      wrongCode: `interface SpanConstructor {
  new (days: number): { days: number };
  new (from: string, to: string): { days: number };
}

declare const Span: SpanConstructor;
new Span("2025-03-01");`,
      compilerError: `index.ts(7,10): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `interface SpanConstructor {
  new (days: number): { days: number };
  new (from: string, to: string): { days: number };
}

class DateSpan {
  readonly days: number;
  constructor(days: number);
  constructor(from: string, to: string);
  constructor(first: number | string, to?: string) {
    this.days =
      typeof first === "number"
        ? first
        : (Date.parse(\`\${to}T00:00:00Z\`) - Date.parse(\`\${first}T00:00:00Z\`)) / 86_400_000;
  }
}

const Span: SpanConstructor = DateSpan;
console.log(new Span(12).days, new Span("2025-03-01", "2025-03-15").days);`,
      compilerResult: `No errors.`,
      output: `12 14`,
      note: `Static factory methods such as DateSpan.between(from, to) say more than an overload. Consider them when you own the class.`
    }
  ]
};

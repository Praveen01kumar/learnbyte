import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Data members, behaviour members and what they imply`,
  level: `beginner`,
  paragraphs: [
    `Most interfaces consist of properties and methods. A property member is a name with a type. A method member is a name with a parameter list and a return type. The interface never contains the body, only the signature, so any object that supplies a compatible function will do.`,
    `Parameter names inside a method signature are documentation. The checker compares parameters by position and type, so an implementation may call them something else. Good names still earn their keep, since your editor shows them when somebody writes a call.`,
    `When you annotate an object literal with an interface, information flows both ways. The finished object is checked, and the parameters of its methods receive their types from the interface, so you do not write them again.`
  ],
  analogy: `A kitchen scale has a display you can read and a tare button you can press. The display is a property, the button is a method, and the leaflet in the box describes both without containing any electronics.`,
  wrongCode: `interface KitchenScale {
  grams: number;
  add(label: string, grams: number): number;
}

const scale: KitchenScale = {
  grams: 0,
  add(label, grams) {
    return label + grams;
  },
};`,
  compilerError: `index.ts(8,3): error TS2322: Type '(label: string, grams: number) => string' is not assignable to type '(label: string, grams: number) => number'.
  Type 'string' is not assignable to type 'number'.`,
  code: `interface KitchenScale {
  grams: number;
  tare(): void;
  add(label: string, grams: number): number;
}

const scale: KitchenScale = {
  grams: 0,
  tare() {
    this.grams = 0;
  },
  add(label, grams) {
    this.grams += grams;
    console.log(\`+ \${label} \${grams} g\`);
    return this.grams;
  },
};

scale.add("flour", 250);
console.log("total", scale.add("sugar", 80));
scale.tare();
console.log("after tare", scale.grams);`,
  compilerResult: `No errors. The parameters label and grams need no annotations, because their types come from the interface.`,
  output: `+ flour 250 g
+ sugar 80 g
total 330
after tare 0`,
  note: `In the wrong version label + grams is string concatenation. The declared return type number is what exposes it.`,
  mistakes: [
    `Forgetting the return type on a method signature. Under strict you get TS7010, because the return type is implicitly any.`,
    `Pulling a method off the object, as in const add = scale.add, and calling it alone. The type still matches, but this is lost at runtime.`
  ],
  edgeCases: [
    `A method declared as returning void accepts an implementation that returns something. Callers simply may not use the result.`
  ],
  subsections: [
    {
      heading: `2.1 Records that travel and objects that act`,
      level: `intermediate`,
      paragraphs: [
        `An interface with only properties describes a record. It can be written to a file, sent as JSON and rebuilt on the other side. As soon as a method appears, the object has to be made by code, because JSON cannot carry functions.`,
        `Mixing both in one interface is legal, and a surprising number of awkward APIs come from adding one small method to what used to be a plain record. The type then claims that parsed data has a method, and the claim is false. Keep the record as its own interface and put the behaviour in functions, or in a second interface that wraps the record.`
      ],
      analogy: `You can post a recipe to a friend in an envelope. You cannot post the cook. If your friend expects the envelope to start chopping onions, somebody described the contents wrongly.`,
      wrongCode: `interface Reading {
  celsius: number;
  toFahrenheit(): number;
}

const reading = JSON.parse('{"celsius":21}') as Reading;
console.log(reading.celsius);
console.log(reading.toFahrenheit());`,
      compilerError: `No compiler error. At runtime:
21
TypeError: reading.toFahrenheit is not a function`,
      code: `interface Reading {
  sensor: string;
  celsius: number;
}

function toFahrenheit(reading: Reading): number {
  return (reading.celsius * 9) / 5 + 32;
}

const original: Reading = { sensor: "greenhouse", celsius: 21 };
const received = JSON.parse(JSON.stringify(original)) as Reading;
console.log(received.sensor, toFahrenheit(received).toFixed(1));`,
      compilerResult: `No errors.`,
      output: `greenhouse 69.8`,
      note: `A quick test when you design an interface: would you ever store it or send it? If yes, leave methods out.`
    },
    {
      heading: `2.2 Chainable methods that return this`,
      level: `intermediate`,
      paragraphs: [
        `Builders and query objects often let you write one call after another. In an interface you express that by giving the method the return type this. It means "whatever object the method was called on", which is more precise than repeating the interface name.`,
        `The difference shows when somebody extends the contract. If where returned the base interface, a chain that starts on a richer object would lose the extra methods after the first call. With this the chain keeps its full type.`
      ],
      analogy: `Handing your tray along a canteen counter, you get the same tray back at every station with something added. You never end up with a smaller tray than you came with.`,
      wrongCode: `interface Filter {
  where(rule: string): Filter;
}
interface PagedFilter extends Filter {
  page(no: number): PagedFilter;
}

function firstPage(filter: PagedFilter): void {
  filter.where("price < 20").page(1);
}`,
      compilerError: `index.ts(9,30): error TS2339: Property 'page' does not exist on type 'Filter'.`,
      code: `interface Filter {
  where(rule: string): this;
}
interface PagedFilter extends Filter {
  page(no: number): this;
  toText(): string;
}

function createFilter(): PagedFilter {
  const parts: string[] = [];
  return {
    where(rule) {
      parts.push(rule);
      return this;
    },
    page(no) {
      parts.push(\`page \${no}\`);
      return this;
    },
    toText: () => parts.join(" | "),
  };
}

console.log(createFilter().where("price < 20").page(1).where("in stock").toText());`,
      compilerResult: `No errors.`,
      output: `price < 20 | page 1 | in stock`,
      note: `Returning this in the type does not force you to mutate one object, but an implementation that returns a fresh object will need more care to satisfy the checker.`
    }
  ]
};
